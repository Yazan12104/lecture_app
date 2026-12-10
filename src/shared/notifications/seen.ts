import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';

/**
 * The backend stores one global notification feed with no per-user read state.
 * The "seen" pointer therefore lives on the device, keyed by user id.
 */
export type SeenMark = {
  createdAt: string;
  id: string;
};

const STORAGE_PREFIX = 'psychology.notifications.seen.v1.';

let currentUserId: string | null = null;
let loadedFor: string | null = null;
let mark: SeenMark | null = null;
let loading: Promise<void> | null = null;

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getMark() {
  return mark;
}

function getLoadedFor() {
  return loadedFor;
}

function storageKey(userId: string) {
  return `${STORAGE_PREFIX}${userId}`;
}

function isSeenMark(value: unknown): value is SeenMark {
  if (typeof value !== 'object' || value === null) return false;

  const candidate = value as Partial<SeenMark>;
  return (
    typeof candidate.createdAt === 'string' && typeof candidate.id === 'string'
  );
}

/** Backend order is `created_at DESC, id DESC`; compare with the same tuple. */
export function isAfterMark(first: SeenMark, second: SeenMark): boolean {
  if (first.createdAt !== second.createdAt) {
    return first.createdAt > second.createdAt;
  }
  return first.id > second.id;
}

async function readMark(userId: string): Promise<SeenMark | null> {
  try {
    const raw = await AsyncStorage.getItem(storageKey(userId));
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    return isSeenMark(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Load the signed-in user's mark once. Switching accounts resets the in-memory
 * mark before the async read so one user's state never leaks into another's.
 */
export function hydrateSeen(userId: string | null): Promise<void> {
  if (userId === currentUserId) {
    return loading ?? Promise.resolve();
  }

  currentUserId = userId;
  loadedFor = null;
  mark = null;
  loading = null;
  emit();

  if (!userId) return Promise.resolve();

  const request = readMark(userId).then((stored) => {
    if (currentUserId !== userId) return;

    mark = stored;
    loadedFor = userId;
    emit();
  });

  loading = request.finally(() => {
    if (currentUserId === userId) loading = null;
  });

  return loading;
}

/** Move the pointer forward only; deleting the newest item must not reopen old ones. */
export async function markSeen(
  userId: string,
  next: SeenMark
): Promise<void> {
  const belongsToUser = loadedFor === userId;
  const alreadyAhead = belongsToUser && mark !== null && !isAfterMark(next, mark);

  currentUserId = userId;
  loadedFor = userId;

  if (alreadyAhead) return;

  mark = next;
  emit();

  try {
    await AsyncStorage.setItem(storageKey(userId), JSON.stringify(next));
  } catch {
    // Best effort: the badge still clears for this session.
  }
}

export function useSeenState(userId: string | null) {
  useEffect(() => {
    if (userId) void hydrateSeen(userId);
  }, [userId]);

  const currentMark = useSyncExternalStore(subscribe, getMark, getMark);
  const currentLoadedFor = useSyncExternalStore(
    subscribe,
    getLoadedFor,
    getLoadedFor
  );

  return {
    mark: currentMark,
    ready: userId === null || currentLoadedFor === userId,
  };
}
