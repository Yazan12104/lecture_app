import { api, ApiError } from '@/shared/api';
import { BASE_URL } from '@/shared/config/env';

export type ReaderMaterialKind = 'summuries' | 'emergency-plans';

export type PdfUnavailableReason = 'locked' | 'missing' | 'network';

/** Raised when a summary or emergency-plan PDF cannot be fetched. */
export class PdfUnavailableError extends Error {
  readonly reason: PdfUnavailableReason;

  constructor(reason: PdfUnavailableReason) {
    super(reason);
    this.name = 'PdfUnavailableError';
    this.reason = reason;
  }
}

type Envelope<T> = {
  success: boolean;
  data: T;
};

type StudyMaterialResponse = {
  id: string;
  title: string;
  is_locked: boolean;
  file_url: string | null;
};

const API_BASE = BASE_URL.replace(/\/+$/, '');
const API_ORIGIN = API_BASE.endsWith('/api')
  ? API_BASE.slice(0, -'/api'.length)
  : API_BASE;

/** Maps the shared content type to the backend route segment. */
export function materialKindForType(
  type: 'summary' | 'emergency_plan'
): ReaderMaterialKind {
  return type === 'summary' ? 'summuries' : 'emergency-plans';
}

/**
 * `file_url` is produced by the backend as `/api/<kind>/<id>/file`, but the
 * value is resolved defensively so an absolute path or a full URL also works.
 */
function resolveFileUrl(fileUrl: string): string {
  if (/^https?:\/\//i.test(fileUrl)) return fileUrl;
  if (fileUrl.startsWith('/api/')) return `${API_ORIGIN}${fileUrl}`;
  if (fileUrl.startsWith('/')) return `${API_BASE}${fileUrl}`;
  return `${API_BASE}/${fileUrl}`;
}

/**
 * Fetches the material record first. The backend hides `file_url` for locked
 * items, which gives the viewer an authoritative access check.
 */
export async function getMaterialFileUrl(
  kind: ReaderMaterialKind,
  id: string
): Promise<string> {
  let response: Envelope<StudyMaterialResponse>;

  try {
    response = await api.get<Envelope<StudyMaterialResponse>>(
      `/${kind}/${id}`
    );
  } catch (error) {
    if (error instanceof ApiError && error.isLocked) {
      throw new PdfUnavailableError('locked');
    }
    if (
      error instanceof ApiError &&
      (error.status === 400 || error.status === 404)
    ) {
      throw new PdfUnavailableError('missing');
    }
    throw error;
  }

  const material = response.data;
  if (!material) throw new PdfUnavailableError('missing');
  if (material.is_locked) throw new PdfUnavailableError('locked');
  if (!material.file_url) throw new PdfUnavailableError('missing');

  return resolveFileUrl(material.file_url);
}
