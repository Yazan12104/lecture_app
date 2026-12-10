import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { clearPersistedCache } from '@/shared/api/persister';
import { queryClient } from '@/shared/api/queryClient';
import type { AuthSession } from '@/shared/types';

const STORAGE_KEY = 'student_session';

let session: AuthSession | null = null;
let hydrated = false;
let hydration: Promise<void> | null = null;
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

function getSessionSnapshot() {
  return session;
}

function getHydratedSnapshot() {
  return hydrated;
}

async function readStoredSession(): Promise<AuthSession | null> {
  if (Platform.OS === 'web') {
    try {
      const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthSession) : null;
    } catch {
      return null;
    }
  }

  try {
    const raw = await SecureStore.getItemAsync(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

async function writeStoredSession(value: AuthSession): Promise<void> {
  const raw = JSON.stringify(value);

  if (Platform.OS === 'web') {
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, raw);
    } catch {
      // Storage can be unavailable in private browsing; keep the in-memory session.
    }
    return;
  }

  try {
    await SecureStore.setItemAsync(STORAGE_KEY, raw);
  } catch {
    // Keep the in-memory session even if the device refuses persistence.
  }
}

async function deleteStoredSession(): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      globalThis.localStorage?.removeItem(STORAGE_KEY);
    } catch {
      // Nothing else to clean up.
    }
    return;
  }

  try {
    await SecureStore.deleteItemAsync(STORAGE_KEY);
  } catch {
    // Nothing else to clean up.
  }
}

/** Load the persisted session once, before the navigator decides where to go. */
export function hydrateSession(): Promise<void> {
  if (hydrated) return Promise.resolve();
  if (hydration) return hydration;

  hydration = (async () => {
    const stored = await readStoredSession();
    if (stored?.token && stored.user) session = stored;
    hydrated = true;
    emit();
  })();

  return hydration;
}

export function getSession() {
  return session;
}

export function getToken() {
  return session?.token ?? null;
}

export async function setSession(next: AuthSession) {
  session = next;
  hydrated = true;
  emit();
  await writeStoredSession(next);
}

export async function clearSession() {
  session = null;
  emit();
  // Drop both copies so a different account never sees another user's cache.
  queryClient.clear();
  await Promise.all([deleteStoredSession(), clearPersistedCache()]);
}

export function useSession() {
  return useSyncExternalStore(subscribe, getSessionSnapshot, getSessionSnapshot);
}

export function useIsAuthenticated() {
  return useSession() !== null;
}

export function useSessionHydrated() {
  return useSyncExternalStore(subscribe, getHydratedSnapshot, getHydratedSnapshot);
}
