import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import type {
  QuizPayload,
  QuizProgress,
  QuizProgressSummary,
} from '@/shared/types';

import { getSession } from './session';

const CACHE_PREFIX = 'quiz-cache-v1:';
const PROGRESS_PREFIX = 'quiz-progress-v1:';

const memoryCache = new Map<string, QuizPayload>();

type CacheEntry = {
  savedAt: string;
  payload: QuizPayload;
};

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function currentUserId() {
  return getSession()?.user.id ?? 'guest';
}

function cacheKey(contentId: string) {
  return `${CACHE_PREFIX}${contentId}`;
}

function progressKey(contentId: string) {
  return `${PROGRESS_PREFIX}${currentUserId()}:${contentId}`;
}

function parseQuestions(raw: string | null): QuizPayload | null {
  if (!raw) return null;
  try {
    const entry = JSON.parse(raw) as Partial<CacheEntry>;
    if (entry.payload && Array.isArray(entry.payload.questions)) {
      return entry.payload;
    }
  } catch {
    // Corrupt cache entries are treated as missing and refetched.
  }
  return null;
}

function parseProgress(raw: string | null): QuizProgress | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<QuizProgress>;
    if (value.answers && typeof value.answers === 'object') {
      return {
        answers: value.answers,
        page: typeof value.page === 'number' ? value.page : 0,
        updatedAt:
          typeof value.updatedAt === 'string' ? value.updatedAt : '',
      };
    }
  } catch {
    // Ignore a corrupt progress entry; the student simply starts over.
  }
  return null;
}

export async function readCachedQuiz(
  contentId: string
): Promise<QuizPayload | null> {
  const memory = memoryCache.get(contentId);
  if (memory) return memory;

  try {
    const payload = parseQuestions(await AsyncStorage.getItem(cacheKey(contentId)));
    if (payload) memoryCache.set(contentId, payload);
    return payload;
  } catch {
    return null;
  }
}

export async function writeCachedQuiz(
  contentId: string,
  payload: QuizPayload
): Promise<void> {
  memoryCache.set(contentId, payload);

  const entry: CacheEntry = {
    savedAt: new Date().toISOString(),
    payload,
  };

  try {
    await AsyncStorage.setItem(cacheKey(contentId), JSON.stringify(entry));
  } catch {
    // The in-memory copy still makes the rest of the session fast.
  }

  notify();
}

export async function readQuizProgress(
  contentId: string
): Promise<QuizProgress | null> {
  try {
    return parseProgress(await AsyncStorage.getItem(progressKey(contentId)));
  } catch {
    return null;
  }
}

export async function writeQuizProgress(
  contentId: string,
  progress: QuizProgress
): Promise<void> {
  try {
    await AsyncStorage.setItem(progressKey(contentId), JSON.stringify(progress));
  } catch {
    // Progress is kept in React state for this session if persistence fails.
  }
  notify();
}

export async function resetQuizProgress(contentId: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(progressKey(contentId));
  } catch {
    // Nothing else to clean up.
  }
  notify();
}

/** Lets list screens refresh their answered-count labels after a quiz changes. */
export function subscribeQuizProgress(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Answered/total counts for a set of exams or banks. Totals come from the
 * locally cached JSON, so a count appears after the student first opens it.
 */
export function useQuizProgressSummary(contentIds: string[]) {
  const idsKey = contentIds.join('|');
  const [summary, setSummary] = useState<Record<string, QuizProgressSummary>>(
    {}
  );

  useEffect(() => {
    let active = true;
    const ids = idsKey ? idsKey.split('|') : [];
    const userId = currentUserId();

    const load = async () => {
      if (ids.length === 0) {
        if (active) setSummary({});
        return;
      }

      try {
        const [progressRows, cacheRows] = await Promise.all([
          AsyncStorage.multiGet(
            ids.map((id) => `${PROGRESS_PREFIX}${userId}:${id}`)
          ),
          AsyncStorage.multiGet(ids.map((id) => `${CACHE_PREFIX}${id}`)),
        ]);

        const next: Record<string, QuizProgressSummary> = {};

        ids.forEach((id, index) => {
          const progress = parseProgress(progressRows[index]?.[1] ?? null);
          const cached = parseQuestions(cacheRows[index]?.[1] ?? null);
          const answered = progress
            ? Object.keys(progress.answers).length
            : 0;
          const total = cached ? cached.questions.length : null;

          if (answered > 0 || total !== null) {
            next[id] = { answered, total };
          }
        });

        if (active) setSummary(next);
      } catch {
        if (active) setSummary({});
      }
    };

    void load();
    const unsubscribe = subscribeQuizProgress(() => {
      void load();
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [idsKey]);

  return summary;
}
