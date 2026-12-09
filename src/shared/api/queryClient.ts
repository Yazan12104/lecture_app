import { QueryClient } from '@tanstack/react-query';

import { ApiError } from './errors';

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
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
