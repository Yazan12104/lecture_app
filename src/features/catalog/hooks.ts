import { useQuery } from '@tanstack/react-query';

import { STATIC_STALE_MS } from '@/shared/api';
import type { ContentSection } from '@/shared/types';

import {
  getSubject,
  getSubjectContent,
  listSectionContent,
  listSubjects,
  type SubjectFilters,
} from './api';

const catalogKeys = {
  allSubjects: ['catalog', 'subjects', 'all'] as const,
  subjects: (year: number, half: number) =>
    ['catalog', 'subjects', year, half] as const,
  subject: (subjectId: string) => ['catalog', 'subject', subjectId] as const,
  subjectContent: (subjectId: string) =>
    ['catalog', 'subject-content', subjectId] as const,
  sectionContent: (subjectId: string, section: ContentSection) =>
    ['catalog', 'section-content', subjectId, section] as const,
};

/** Every subject across all years; used for search and year/half counts. */
export function useAllSubjects() {
  return useQuery({
    queryKey: catalogKeys.allSubjects,
    queryFn: () => listSubjects({ limit: 100 }),
    staleTime: STATIC_STALE_MS,
  });
}

export function useSubjects(filters: SubjectFilters) {
  return useQuery({
    queryKey: catalogKeys.subjects(filters.year ?? 0, filters.half ?? 0),
    queryFn: () => listSubjects(filters),
    staleTime: STATIC_STALE_MS,
    enabled: filters.year !== undefined && filters.half !== undefined,
  });
}

export function useSubject(subjectId: string) {
  return useQuery({
    queryKey: catalogKeys.subject(subjectId),
    queryFn: () => getSubject(subjectId),
    staleTime: STATIC_STALE_MS,
    enabled: Boolean(subjectId),
  });
}

/** Section counts for SubjectDetail: three lists plus the single bank. */
export function useSubjectContent(subjectId: string) {
  return useQuery({
    queryKey: catalogKeys.subjectContent(subjectId),
    queryFn: () => getSubjectContent(subjectId),
    staleTime: STATIC_STALE_MS,
    enabled: Boolean(subjectId),
  });
}

export function useSectionContent(
  subjectId: string,
  section: ContentSection
) {
  return useQuery({
    queryKey: catalogKeys.sectionContent(subjectId, section),
    queryFn: () => listSectionContent(subjectId, section),
    staleTime: STATIC_STALE_MS,
    enabled: Boolean(subjectId),
  });
}
