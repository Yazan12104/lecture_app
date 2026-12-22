import { QueryClient } from '@tanstack/react-query';

import { ApiError } from './errors';

/** How long catalog data stays usable on disk and in memory. */
export const CACHE_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

/**
 * How long a response counts as fresh. Inside this window, opening or
 * swiping to a screen reads the (persisted) cache and sends no request; the
 * student refreshes with pull-to-refresh, which always refetches. Kept long on
 * purpose: the backend rate limit is per IP and campuses share one address.
 */
export const DEFAULT_STALE_MS = 1000 * 60 * 10; // 10 minutes

/** For content an admin changes rarely (subjects, packages, payment details). */
export const STATIC_STALE_MS = 1000 * 60 * 30; // 30 minutes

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

/**
 * Marks the cached subject content as stale (and refetches what is on screen).
 * Call it when the student's access changed on the server, for example an admin
 * approved a payment: every cached list still says `can_access: false`.
 */
export function invalidateAccessQueries() {
  return queryClient.invalidateQueries({
    predicate: ({ queryKey }) =>
      queryKey[0] === 'catalog' &&
      (queryKey[1] === 'subject-content' || queryKey[1] === 'section-content'),
  });
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetry,
      staleTime: DEFAULT_STALE_MS,
      // Keep inactive queries around so they can be shown while offline.
      gcTime: CACHE_MAX_AGE_MS,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
