import { env } from '@/shared/config/env';

import { ApiError, type ApiErrorCode } from './errors';
import { tokenExpiresAt } from './tokenExpiry';

type QueryValue = string | number | boolean | undefined | null;

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type RequestOptions = {
  method?: HttpMethod;
  body?: unknown;
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
  auth?: boolean;
  /** Overrides the default request timeout, e.g. for best-effort logout. */
  timeoutMs?: number;
  /** Explicit bearer token for calls made after the local session is cleared. */
  token?: string | null;
  /** Never renew the session for this call (the renewal call itself, logout). */
  skipRefresh?: boolean;
};

/** Internal: set on the single repeat made after a renewal. */
type InternalOptions = RequestOptions & { retried?: boolean };

let getToken: (() => string | null) | null = null;
let getRefreshToken: (() => string | null) | null = null;
let onTokenRefreshed: ((token: string) => Promise<void> | void) | null = null;
let onUnauthorized: (() => void) | null = null;
let onRejected: (() => void) | null = null;

/** Requests currently on the wire; sign-out aborts them to avoid stale 401s. */
const activeRequests = new Set<AbortController>();

/** Abort every in-flight API request (used when signing out). */
export function abortPendingRequests(): void {
  for (const controller of activeRequests) controller.abort();
  activeRequests.clear();
}

/**
 * Wired in Phase C when the session store owns real tokens.
 * Keeping it here now means no screen or hook imports the store directly.
 */
export function configureApiAuth(handlers: {
  token?: () => string | null;
  /** The refresh token of the signed-in session, if it has one. */
  refreshToken?: () => string | null;
  /** The server issued a new access token for the session: store it. */
  tokenRefreshed?: (token: string) => Promise<void> | void;
  unauthorized?: () => void;
  /** The server answered ACCOUNT_REJECTED (login or any authenticated call). */
  rejected?: () => void;
}) {
  getToken = handlers.token ?? null;
  getRefreshToken = handlers.refreshToken ?? null;
  onTokenRefreshed = handlers.tokenRefreshed ?? null;
  onUnauthorized = handlers.unauthorized ?? null;
  onRejected = handlers.rejected ?? null;
}

function buildQuery(query?: Record<string, QueryValue>): string {
  if (!query) return '';

  const parts = Object.entries(query)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`
    );

  return parts.length > 0 ? `?${parts.join('&')}` : '';
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const base = env.apiBaseUrl.replace(/\/+$/, '');
  const suffix = path.startsWith('/') ? path : `/${path}`;
  return `${base}${suffix}${buildQuery(query)}`;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

type ServerEnvelope = {
  code?: string;
  message?: string;
  error?: string | { code?: string; message?: string };
};

function readEnvelope(payload: unknown): { code?: string; message?: string } {
  if (typeof payload !== 'object' || payload === null) return {};
  const envelope = payload as ServerEnvelope;

  // The backend commonly returns `{ success: false, error: "..." }`.
  if (typeof envelope.error === 'string') {
    return { code: envelope.code, message: envelope.error };
  }

  return {
    code: envelope.error?.code ?? envelope.code,
    message: envelope.error?.message ?? envelope.message,
  };
}

const serverCodes: Record<string, ApiErrorCode> = {
  LOCKED: 'LOCKED',
  FORBIDDEN: 'FORBIDDEN',
  ACCOUNT_NOT_VERIFIED: 'NOT_VERIFIED',
  ACCOUNT_REJECTED: 'REJECTED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  DUPLICATE_TX: 'DUPLICATE_TX',
  URL_EXPIRED: 'URL_EXPIRED',
  RATE_LIMITED: 'RATE_LIMITED',
};

function mapServerCode(code: string | undefined): ApiErrorCode {
  if (!code) return 'HTTP';
  return serverCodes[code] ?? 'HTTP';
}

// ---- renewing the session --------------------------------------------------
//
// The access token lasts an hour. Instead of signing the student out when it
// ends, the app trades its refresh token for a new one (POST /auth/refresh).
// The server allows only a few of these per hour and ends the session beyond
// that, so the app asks as rarely as it can:
//  - one renewal at a time, shared by every request that needs it;
//  - a request that finds the token already replaced just uses the new one;
//  - the "about to expire" check is skipped for a while after a renewal, so a
//    phone with a wrong clock cannot ask over and over;
//  - a lost answer is retried (the server hands back the same token for a
//    retry within a minute and does not count it).
// Only a clear "no" from the server signs the student out. A network failure
// never does.

const REFRESH_ATTEMPTS = 3;
const REFRESH_RETRY_DELAYS_MS = [800, 2000];
const REFRESH_TIMEOUT_MS = 15_000;
/** Renew in advance when the token has less than this left. */
const EXPIRY_MARGIN_MS = 60_000;
/** No advance renewal this soon after the last one. */
const ADVANCE_RENEWAL_PAUSE_MS = 10 * 60_000;

let renewal: Promise<string> | null = null;
let lastRenewalAt = 0;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

type RefreshEnvelope = { data?: { token?: string } };

function isTransient(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.code === 'NETWORK' ||
      error.code === 'TIMEOUT' ||
      (error.status !== undefined && error.status >= 500))
  );
}

function isRefreshLimit(error: unknown): boolean {
  if (!(error instanceof ApiError) || error.status !== 429) return false;
  const details = error.details as { code?: string } | null;
  return details?.code === 'REFRESH_LIMIT';
}

async function requestNewAccessToken(): Promise<string> {
  const refreshToken = getRefreshToken?.();
  if (!refreshToken) {
    throw new ApiError('Unauthorized', { code: 'UNAUTHORIZED', status: 401 });
  }

  let lastError: unknown;

  for (let attempt = 0; attempt < REFRESH_ATTEMPTS; attempt += 1) {
    // Signing out clears the refresh token first; never keep retrying a
    // renewal for a session that no longer exists.
    if (getRefreshToken?.() !== refreshToken) {
      throw new ApiError('Unauthorized', { code: 'UNAUTHORIZED', status: 401 });
    }

    try {
      const response = await request<RefreshEnvelope>('/auth/refresh', {
        method: 'POST',
        body: { refresh_token: refreshToken },
        auth: false,
        skipRefresh: true,
        timeoutMs: REFRESH_TIMEOUT_MS,
      });

      const token = response.data?.token;
      if (!token) throw new ApiError('Invalid refresh response', { code: 'PARSE' });

      await onTokenRefreshed?.(token);
      lastRenewalAt = Date.now();
      return token;
    } catch (error) {
      lastError = error;

      // The session was signed out while this renewal was running (the
      // request above was aborted on purpose): stop instead of retrying.
      if (getRefreshToken?.() !== refreshToken) {
        throw new ApiError('Unauthorized', { code: 'UNAUTHORIZED', status: 401 });
      }

      if (!isTransient(error)) {
        // The server answered. A dead or rejected refresh token already ended
        // the session inside `request` (401 / ACCOUNT_REJECTED); the hourly
        // limit is the one other answer that ends it.
        if (isRefreshLimit(error)) onUnauthorized?.();
        throw error;
      }

      const delay = REFRESH_RETRY_DELAYS_MS[attempt];
      if (delay !== undefined) await sleep(delay);
    }
  }

  throw lastError;
}

/** Renews the session once, however many requests ask at the same time. */
function renewSession(): Promise<string> {
  renewal ??= requestNewAccessToken().finally(() => {
    renewal = null;
  });
  return renewal;
}

function canRenew(options: InternalOptions): boolean {
  return (
    options.auth !== false &&
    options.token === undefined &&
    options.skipRefresh !== true &&
    Boolean(getRefreshToken?.())
  );
}

/** The token a request should carry, renewing it first if it is about to expire. */
async function currentToken(options: InternalOptions): Promise<string | null> {
  const token = options.token !== undefined ? options.token : (getToken?.() ?? null);
  if (!token || !canRenew(options)) return token;

  const expiresAt = tokenExpiresAt(token);
  const dueSoon = expiresAt !== null && expiresAt - Date.now() < EXPIRY_MARGIN_MS;
  const paused = Date.now() - lastRenewalAt < ADVANCE_RENEWAL_PAUSE_MS;
  if (!dueSoon || paused) return token;

  try {
    return await renewSession();
  } catch (error) {
    // Could not renew in advance: try with the token we have. If the server
    // really refuses it, the 401 path below renews again (or ends the session).
    if (isTransient(error)) return token;
    throw error;
  }
}

async function request<T>(
  path: string,
  options: InternalOptions = {}
): Promise<T> {
  const {
    method = 'GET',
    body,
    query,
    signal: externalSignal,
    auth = true,
    timeoutMs = env.requestTimeoutMs,
  } = options;

  // Resolved before the timer starts: renewing the session must not eat into
  // this request's own time limit.
  const usedToken = auth ? await currentToken(options) : null;

  const url = buildUrl(path, query);
  const controller = new AbortController();
  activeRequests.add(controller);
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  const abortFromCaller = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener('abort', abortFromCaller);
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Accept-Language': 'ar',
  };

  const isFormData = body instanceof FormData;
  if (body !== undefined && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  if (usedToken) headers.Authorization = `Bearer ${usedToken}`;

  try {
    const response = await fetch(url, {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
      signal: controller.signal,
    });

    const text = await response.text();
    const payload = text ? parseJson(text) : null;

    if (response.status === 401) {
      // The access token ended (or was replaced by a newer one). Renew the
      // session and repeat the request once, instead of signing the student out.
      if (usedToken && !options.retried && canRenew(options)) {
        const latest = getToken?.() ?? null;
        if (!latest || latest === usedToken) await renewSession();
        return await request<T>(path, { ...options, retried: true });
      }

      onUnauthorized?.();
      throw new ApiError('Unauthorized', {
        code: 'UNAUTHORIZED',
        status: 401,
        details: payload,
      });
    }

    if (!response.ok) {
      const envelope = readEnvelope(payload);
      const code: ApiErrorCode =
        response.status === 429
          ? 'RATE_LIMITED'
          : response.status === 403 && !envelope.code
            ? 'FORBIDDEN'
            : mapServerCode(envelope.code);

      if (code === 'REJECTED') onRejected?.();

      throw new ApiError(envelope.message ?? `HTTP ${response.status}`, {
        code,
        status: response.status,
        details: payload,
      });
    }

    return payload as T;
  } catch (error) {
    if (__DEV__) {
      console.warn(`[api] ${method} ${url} failed`, error);
    }

    if (error instanceof ApiError) throw error;

    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError('Request timed out', { code: 'TIMEOUT' });
    }

    throw new ApiError('Network request failed', {
      code: 'NETWORK',
      details: error,
    });
  } finally {
    clearTimeout(timeout);
    activeRequests.delete(controller);
    externalSignal?.removeEventListener('abort', abortFromCaller);
  }
}

export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'GET' }),

  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'method' | 'body'>
  ) => request<T>(path, { ...options, method: 'POST', body }),

  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'method' | 'body'>
  ) => request<T>(path, { ...options, method: 'PATCH', body }),

  put: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'method' | 'body'>
  ) => request<T>(path, { ...options, method: 'PUT', body }),

  delete: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'DELETE' }),
};
