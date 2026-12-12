import { useSyncExternalStore } from 'react';

import { clearSession } from './session';

/**
 * "This account was rejected by an admin."
 *
 * Kept in memory only. The server revokes the token the moment it sees a
 * rejected account, so there is nothing to restore after a restart: signing in
 * again is refused with the same code and lands on the same screen.
 */
let rejected = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function useIsRejected() {
  return useSyncExternalStore(
    subscribe,
    () => rejected,
    () => rejected
  );
}

/**
 * Called by the API client whenever the server answers `ACCOUNT_REJECTED`.
 * Flags the state first, then drops the local session (the server already
 * revoked the token) so the auth stack opens on the rejection screen.
 */
export async function handleAccountRejected() {
  if (!rejected) {
    rejected = true;
    emit();
  }
  await clearSession();
}

/** The student has seen the message and moves on (for example to register). */
export function acknowledgeRejection() {
  if (!rejected) return;
  rejected = false;
  emit();
}
