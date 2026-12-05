/**
 * Backend base URL used by every API call.
 *
 * Change this single constant when the backend moves. It already includes
 * the `/api` prefix because every backend route is mounted under it.
 */
export const BASE_URL = "http://192.168.1.13:3019/api";

export const env = {
  apiBaseUrl: BASE_URL,
  requestTimeoutMs: 20_000,
} as const;
