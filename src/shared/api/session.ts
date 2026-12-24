import { clearSession, getSession } from '@/shared/store/session';

import { abortPendingRequests, api } from './client';

/** Sessions whose revoke request is already in flight. */
const revokingSessions = new Set<string>();

/**
 * Clear the local session immediately so sign-out never waits on a slow
 * network. Revoking the token on the backend is a single best-effort request
 * per session, using the tokens captured before the session is cleared.
 *
 * Repeated taps find no session after the first call, and `revokingSessions`
 * guarantees the same session can never send two logout requests.
 */
export function signOut(): Promise<void> {
  const session = getSession();
  const token = session?.token ?? null;
  const refreshToken = session?.refreshToken ?? null;

  // clearSession emits synchronously before awaiting storage cleanup, so the
  // navigator leaves the authenticated stack right away.
  const cleanup = clearSession();

  if (session && (token || refreshToken)) {
    const key = refreshToken ?? token;
    if (key && !revokingSessions.has(key)) {
      revokingSessions.add(key);
      // Stop other calls (including a token refresh) from racing the revoke
      // and logging avoidable 401/4XX responses afterwards.
      abortPendingRequests();

      // Either token is enough for the server to end the session, so this
      // still works when the access token has already expired. The request is
      // fire-and-forget: the local session is already gone.
      void api
        .post(
          '/auth/logout',
          refreshToken ? { refresh_token: refreshToken } : undefined,
          { token, skipRefresh: true, timeoutMs: 8000 }
        )
        .catch(() => {
          // A failed revoke must never block or undo local sign-out.
        })
        .finally(() => {
          revokingSessions.delete(key);
        });
    }
  }

  return cleanup;
}
