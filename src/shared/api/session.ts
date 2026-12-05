import { clearSession, getSession } from '@/shared/store/session';

import { api } from './client';

/**
 * Revoke the token on the backend (best effort) and always clear the local
 * session so the navigator returns to the auth stack.
 */
export async function signOut(): Promise<void> {
  if (getSession()) {
    try {
      await api.post('/auth/logout');
    } catch {
      // A revoked/expired token should not block local sign-out.
    }
  }

  await clearSession();
}
