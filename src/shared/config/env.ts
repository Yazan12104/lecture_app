/**
 * Public runtime configuration.
 *
 * Only `EXPO_PUBLIC_*` variables are inlined into the bundle. Copy
 * `.env.example` to `.env` and set the backend URL once it exists.
 * While the URL is empty, API calls fail fast with `NOT_CONFIGURED`
 * instead of hanging — screens show the "service unavailable" state.
 */
const apiBaseUrl = (process.env.EXPO_PUBLIC_API_BASE_URL ?? '').trim();
const contentOrigin = (process.env.EXPO_PUBLIC_CONTENT_ORIGIN ?? '').trim();

export const env = {
  apiBaseUrl,
  contentOrigin,
  isApiConfigured: apiBaseUrl.length > 0,
  requestTimeoutMs: 20_000,
} as const;
