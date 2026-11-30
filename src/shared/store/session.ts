import { useSyncExternalStore } from 'react';

/**
 * Phase A placeholder for the real session store.
 * Phase C replaces this with tokens + user from secure storage.
 */
let authenticated = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return authenticated;
}

export function setAuthenticated(value: boolean) {
  if (authenticated === value) return;
  authenticated = value;
  listeners.forEach((listener) => listener());
}

export function useIsAuthenticated() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
