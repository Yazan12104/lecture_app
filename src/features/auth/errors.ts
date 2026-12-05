import { ApiError } from '@/shared/api';

import { authCopy } from './copy';

/**
 * The backend returns plain English messages inside `{ success, error }`.
 * Screens must show Arabic, so map the known cases to copy instead of
 * rendering `error.message` directly.
 */
export function authErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return authCopy.errors.generic;

  if (
    error.code === 'NOT_CONFIGURED' ||
    error.code === 'NETWORK' ||
    error.code === 'TIMEOUT'
  ) {
    return authCopy.errors.network;
  }

  const server = error.message.toLowerCase();

  if (server.includes('invalid credentials')) return authCopy.login.failed;
  if (server.includes('already registered')) return authCopy.register.phoneTaken;
  if (server.includes('password must be at least')) {
    return authCopy.register.weakPassword;
  }
  if (server.includes('university card')) return authCopy.register.cardInvalid;
  if (server.includes('required')) return authCopy.errors.invalidFields;

  return authCopy.errors.generic;
}
