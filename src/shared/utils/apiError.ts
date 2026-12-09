import { ApiError } from '@/shared/api/errors';
import { commonCopy } from '@/shared/copy';

type ErrorCopy = {
  title?: string;
  body?: string;
};

/**
 * Maps a normalized API error to user-facing Arabic copy.
 *
 * Screens call this so a 429 (rate limited) is not shown with the generic
 * "check your connection" message, which is misleading.
 */
export function apiErrorCopy(error: unknown): ErrorCopy {
  if (!(error instanceof ApiError)) return {};

  switch (error.code) {
    case 'RATE_LIMITED':
      return {
        title: commonCopy.states.rateLimitedTitle,
        body: commonCopy.states.rateLimitedBody,
      };
    case 'NETWORK':
      return {
        title: commonCopy.states.offlineTitle,
        body: commonCopy.states.offlineBody,
      };
    default:
      return {};
  }
}
