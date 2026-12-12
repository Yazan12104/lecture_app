export type ApiErrorCode =
  | 'NOT_CONFIGURED'
  | 'NETWORK'
  | 'TIMEOUT'
  | 'HTTP'
  | 'PARSE'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_VERIFIED'
  | 'REJECTED'
  | 'LOCKED'
  | 'DUPLICATE_TX'
  | 'URL_EXPIRED'
  | 'RATE_LIMITED'
  | 'UNKNOWN';

type ApiErrorOptions = {
  code: ApiErrorCode;
  status?: number;
  details?: unknown;
};

/**
 * Normalised error shape for every request. Screens map `code` to Arabic copy;
 * they never render a raw server message.
 */
export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status?: number;
  readonly details?: unknown;

  constructor(message: string, options: ApiErrorOptions) {
    super(message);
    this.name = 'ApiError';
    this.code = options.code;
    this.status = options.status;
    this.details = options.details;
  }

  get isUnauthorized() {
    return this.code === 'UNAUTHORIZED';
  }

  get isLocked() {
    return this.code === 'LOCKED' || this.code === 'FORBIDDEN';
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof Error) {
    return new ApiError(error.message, { code: 'UNKNOWN', details: error });
  }
  return new ApiError('Unknown error', { code: 'UNKNOWN', details: error });
}
