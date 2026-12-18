import { clearSession, getSession } from '@/shared/store/session';

import { api } from './client';

let pendingSignOut: Promise<void> | null = null;

/**
 * Clear the local session immediately so sign-out never waits on a slow
 * network. Revoking the token on the backend stays best effort in the
 * background, using the token captured before the session is cleared.
 */
export function signOut(): Promise<void> {
  if (pendingSignOut) return pendingSignOut;

  const token = getSession()?.token;

  // clearSession emits synchronously before awaiting storage cleanup, so the
  // navigator leaves the authenticated stack right away.
  const cleanup = clearSession();

  if (token) {
    void api
      .post('/auth/logout', undefined, { token, timeoutMs: 8000 })
      .catch(() => {
        // The local session is already gone; an expired token needs no revoke.
      });
  }

  pendingSignOut = cleanup.finally(() => {
    pendingSignOut = null;
  });
  return pendingSignOut;
}
