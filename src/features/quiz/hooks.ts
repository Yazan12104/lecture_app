import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';

import {
  readCachedQuiz,
  readQuizProgress,
  resetQuizProgress,
  writeCachedQuiz,
  writeQuizProgress,
} from '@/shared/store/quizStorage';
import type {
  QuizContentType,
  QuizPayload,
  QuizProgress,
} from '@/shared/types';

import { fetchQuiz } from './api';

const quizKeys = {
  content: (type: QuizContentType, contentId: string) =>
    ['quiz', type, contentId] as const,
};

function emptyProgress(): QuizProgress {
  return { answers: {}, page: 0, updatedAt: '' };
}

/**
 * Cache-first quiz loader. The cached copy renders immediately; the network
 * response refreshes it in the background and is written back to the device.
 */
export function useQuiz(type: QuizContentType, contentId: string) {
  const [cached, setCached] = useState<QuizPayload | null>(null);
  const [cacheChecked, setCacheChecked] = useState(false);

  useEffect(() => {
    let active = true;

    void readCachedQuiz(contentId).then((payload) => {
      if (!active) return;
      setCached(payload);
      setCacheChecked(true);
    });

    return () => {
      active = false;
    };
  }, [contentId]);

  const query = useQuery({
    queryKey: quizKeys.content(type, contentId),
    queryFn: async () => {
      const payload = await fetchQuiz(type, contentId);
      await writeCachedQuiz(contentId, payload);
      return payload;
    },
    enabled: Boolean(contentId),
    staleTime: 5 * 60_000,
    gcTime: 24 * 60 * 60_000,
    retry: 1,
  });

  const data = query.data ?? cached;
  const hasData = data !== null;

  return {
    data,
    isPending: !hasData && (!cacheChecked || query.isPending),
    isError: !hasData && cacheChecked && query.isError,
    /** Cached questions are shown while a refresh is failing (offline). */
    isOfflineCopy: hasData && query.isError,
    refetch: query.refetch,
  };
}

/** Per-user answers and page for one exam or bank, persisted on the device. */
export function useQuizProgress(contentId: string) {
  const [progress, setProgress] = useState<QuizProgress>(emptyProgress);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    void readQuizProgress(contentId).then((stored) => {
      if (!active) return;
      setProgress(stored ?? emptyProgress());
      setLoaded(true);
    });

    return () => {
      active = false;
    };
  }, [contentId]);

  const chooseAnswer = useCallback(
    (index: number, value: string) => {
      setProgress((previous) => {
        // Answers are final once chosen, so feedback cannot be gamed.
        if (previous.answers[index] !== undefined) return previous;

        const next: QuizProgress = {
          answers: { ...previous.answers, [index]: value },
          page: previous.page,
          updatedAt: new Date().toISOString(),
        };
        void writeQuizProgress(contentId, next);
        return next;
      });
    },
    [contentId]
  );

  const changePage = useCallback(
    (page: number) => {
      setProgress((previous) => {
        if (previous.page === page) return previous;

        const next: QuizProgress = {
          ...previous,
          page,
          updatedAt: new Date().toISOString(),
        };
        void writeQuizProgress(contentId, next);
        return next;
      });
    },
    [contentId]
  );

  const reset = useCallback(() => {
    setProgress({ answers: {}, page: 0, updatedAt: new Date().toISOString() });
    void resetQuizProgress(contentId);
  }, [contentId]);

  return { progress, loaded, chooseAnswer, changePage, reset };
}
