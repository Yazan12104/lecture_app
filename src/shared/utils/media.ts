import { env } from '@/shared/config/env';

/** Backend route prefix; media files are served from the server root. */
const API_SUFFIX = '/api';

function backendOrigin(): string {
  const base = env.apiBaseUrl.replace(/\/+$/, '');
  return base.endsWith(API_SUFFIX) ? base.slice(0, -API_SUFFIX.length) : base;
}

/**
 * Turns a media link from the backend into one the app can load.
 *
 * Release builds of the app refuse plain `http://` images (development builds
 * allow them, which hides the problem). Behind a proxy the backend can hand out
 * `http://` links to its own files, so a link to the backend's own host is
 * upgraded to `https://` whenever the backend itself is reached over https.
 * Relative paths are resolved against the backend origin (not the `/api` prefix).
 */
export function resolveMediaUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^data:/i.test(trimmed)) return trimmed;

  const origin = backendOrigin();

  if (/^https?:\/\//i.test(trimmed)) {
    const insecureOwnHost =
      /^http:\/\//i.test(trimmed) &&
      /^https:\/\//i.test(origin) &&
      trimmed.slice('http://'.length).toLowerCase().startsWith(
        origin.slice('https://'.length).toLowerCase() + '/'
      );

    return insecureOwnHost ? `https://${trimmed.slice('http://'.length)}` : trimmed;
  }

  if (/^\/\//.test(trimmed)) return `https:${trimmed}`;

  return `${origin}/${trimmed.replace(/^\/+/, '')}`;
}
