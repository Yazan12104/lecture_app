import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import type { PdfContentType } from '@/shared/types';

import { getSession } from './session';

const PROGRESS_PREFIX = 'reading-progress-v1:';

const listeners = new Set<() => void>();

/** One PDF the student has scrolled through, kept only on the device. */
export type ReadingProgress = {
  contentId: string;
  type: PdfContentType;
  title: string;
  subjectName?: string;
  /** Scroll position, 0 → 1. */
  ratio: number;
  updatedAt: string;
};

function currentUserId() {
  return getSession()?.user.id ?? 'guest';
}

function progressKey(contentId: string) {
  return `${PROGRESS_PREFIX}${currentUserId()}:${contentId}`;
}

function userPrefix() {
  return `${PROGRESS_PREFIX}${currentUserId()}:`;
}

function clampRatio(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(Math.max(value, 0), 1);
}

function parseProgress(raw: string | null): ReadingProgress | null {
  if (!raw) return null;

  try {
    const value = JSON.parse(raw) as Partial<ReadingProgress>;
    const isPdf =
      value.type === 'summary' || value.type === 'emergency_plan';

    if (
      typeof value.contentId !== 'string' ||
      typeof value.title !== 'string' ||
      typeof value.ratio !== 'number' ||
      !isPdf
    ) {
      return null;
    }

    return {
      contentId: value.contentId,
      type: value.type as PdfContentType,
      title: value.title,
      subjectName:
        typeof value.subjectName === 'string' ? value.subjectName : undefined,
      ratio: clampRatio(value.ratio),
      updatedAt:
        typeof value.updatedAt === 'string' ? value.updatedAt : '',
    };
  } catch {
    // A corrupt entry is treated as missing; the student simply starts over.
    return null;
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

export async function readReadingProgress(
  contentId: string
): Promise<ReadingProgress | null> {
  try {
    return parseProgress(await AsyncStorage.getItem(progressKey(contentId)));
  } catch {
    return null;
  }
}

export async function writeReadingProgress(
  entry: Omit<ReadingProgress, 'updatedAt'>
): Promise<void> {
  const next: ReadingProgress = {
    ...entry,
    ratio: clampRatio(entry.ratio),
    updatedAt: new Date().toISOString(),
  };

  try {
    await AsyncStorage.setItem(
      progressKey(entry.contentId),
      JSON.stringify(next)
    );
  } catch {
    // The reader keeps working for this session if persistence fails.
  }

  notify();
}

/** Most recently updated document, or null when nothing was opened yet. */
export async function readLatestReadingProgress(): Promise<ReadingProgress | null> {
  try {
    const prefix = userPrefix();
    const keys = (await AsyncStorage.getAllKeys()).filter((key) =>
      key.startsWith(prefix)
    );

    if (keys.length === 0) return null;

    const rows = await AsyncStorage.multiGet(keys);
    let latest: ReadingProgress | null = null;

    rows.forEach(([, raw]) => {
      const entry = parseProgress(raw);
      if (entry && (!latest || entry.updatedAt > latest.updatedAt)) {
        latest = entry;
      }
    });

    return latest;
  } catch {
    return null;
  }
}

export function subscribeReadingProgress(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Cache-only: reads AsyncStorage and updates whenever the readers save. */
export function useLatestReadingProgress() {
  const [entry, setEntry] = useState<ReadingProgress | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const next = await readLatestReadingProgress();
      if (!active) return;
      setEntry(next);
      setReady(true);
    };

    void load();
    const unsubscribe = subscribeReadingProgress(() => {
      void load();
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return { entry, ready };
}
