import { env } from '@/shared/config/env';

import { ApiError, type ApiErrorCode } from './errors';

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
};

let getToken: (() => string | null) | null = null;
let onUnauthorized: (() => void) | null = null;
let onRejected: (() => void) | null = null;

/**
 * Wired in Phase C when the session store owns real tokens.
 * Keeping it here now means no screen or hook imports the store directly.
 */
export function configureApiAuth(handlers: {
  token?: () => string | null;
  unauthorized?: () => void;
  /** The server answered ACCOUNT_REJECTED (login or any authenticated call). */
  rejected?: () => void;
}) {
  getToken = handlers.token ?? null;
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

async function request<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const {
    method = 'GET',
    body,
    query,
    signal: externalSignal,
    auth = true,
    timeoutMs = env.requestTimeoutMs,
    token: explicitToken,
  } = options;

  const url = buildUrl(path, query);
  const controller = new AbortController();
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

  if (auth) {
    const token = explicitToken !== undefined ? explicitToken : getToken?.();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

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
