import { QueryClient } from '@tanstack/react-query';

import { ApiError } from './errors';

/** How long catalog data stays usable on disk and in memory. */
export const CACHE_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError) {
    // Retrying a rate-limited request immediately only burns more of the
    // budget, and other 4xx responses will not change on a retry.
    if (error.code === 'RATE_LIMITED') return false;
    if (
      typeof error.status === 'number' &&
      error.status >= 400 &&
      error.status < 500 &&
      error.status !== 408
    ) {
      return false;
    }
  }

  return failureCount < 1;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetry,
      staleTime: 30_000,
      // Keep inactive queries around so they can be shown while offline.
      gcTime: CACHE_MAX_AGE_MS,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
