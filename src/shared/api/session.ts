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

  const session = getSession();
  const token = session?.token;
  const refreshToken = session?.refreshToken;

  // clearSession emits synchronously before awaiting storage cleanup, so the
  // navigator leaves the authenticated stack right away.
  const cleanup = clearSession();

  // Either token is enough for the server to end the session, so this still
  // works when the access token has already expired.
  if (token || refreshToken) {
    void api
      .post(
        '/auth/logout',
        refreshToken ? { refresh_token: refreshToken } : undefined,
        { token: token ?? null, skipRefresh: true, timeoutMs: 8000 }
      )
      .catch(() => {
        // The local session is already gone; an expired token needs no revoke.
      });
  }

  pendingSignOut = cleanup.finally(() => {
    pendingSignOut = null;
  });
  return pendingSignOut;
}
