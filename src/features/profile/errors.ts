import { ApiError } from '@/shared/api';

import { profileCopy } from './copy';

/**
 * The backend returns plain English messages inside `{ success, error }`.
 * Screens must show Arabic, so map the known cases to copy instead of
 * rendering `error.message` directly.
 */
export function profileErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return profileCopy.errors.generic;

  if (
    error.code === 'NOT_CONFIGURED' ||
    error.code === 'NETWORK' ||
    error.code === 'TIMEOUT'
  ) {
    return profileCopy.errors.network;
  }

  const server = error.message.toLowerCase();

  if (server.includes('already registered')) return profileCopy.errors.phoneTaken;
  if (server.includes('current password is incorrect')) {
    return profileCopy.errors.currentPasswordWrong;
  }
  if (server.includes('different from the current')) {
    return profileCopy.errors.samePassword;
  }
  if (server.includes('password must be at least')) {
    return profileCopy.errors.weakPassword;
  }
  if (server.includes('required')) return profileCopy.errors.invalidFields;

  return profileCopy.errors.generic;
}
