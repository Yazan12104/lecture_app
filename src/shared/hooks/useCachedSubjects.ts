import { useQueryClient, type QueryCache } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import type { ContentSection } from '@/shared/types';

/**
 * Cache-only view of the catalog used by Home and My Subjects. It sends no
 * requests: it reads the persisted React Query cache and re-renders when it
 * changes (for example after the student opens a subject).
 */

type CachedCatalogSubject = {
  id: string;
  name: string;
  year: number;
  half: number;
};

type CachedContentItem = {
  id: string;
  /** Full subject-content payload. */
  is_locked?: boolean;
  can_access?: boolean;
  /** Already-normalised section-content payload. */
  locked?: boolean;
};

type CachedSubjectContent = {
  emergency_plans?: CachedContentItem[];
  summaries?: CachedContentItem[];
  past_exams?: CachedContentItem[];
  question_banks?: CachedContentItem[];
};

export type CachedMySubject = {
  id: string;
  title: string;
  year: number;
  half: number;
  access: 'open' | 'partial';
  accessibleCount: number;
  totalCount: number;
};

const SECTIONS: ContentSection[] = [
  'emergency_plans',
  'summaries',
  'past_exams',
  'question_bank',
];

function isAccessible(item: CachedContentItem) {
  if (typeof item.locked === 'boolean') return !item.locked;
  return item.is_locked !== true || item.can_access === true;
}

function readContentItems(
  cache: QueryCache,
  subjectId: string
): CachedContentItem[] | null {
  const full = cache.find({
    queryKey: ['catalog', 'subject-content', subjectId],
    exact: true,
  });
  const fullData = full?.state.data as CachedSubjectContent | undefined;

  if (fullData) {
    return [
      ...(fullData.emergency_plans ?? []),
      ...(fullData.summaries ?? []),
      ...(fullData.past_exams ?? []),
      ...(fullData.question_banks ?? []),
    ];
  }

  // Students may only have opened a section list, which caches its own key.
  const byId = new Map<string, CachedContentItem>();
  let found = false;

  SECTIONS.forEach((section) => {
    const query = cache.find({
      queryKey: ['catalog', 'section-content', subjectId, section],
      exact: true,
    });
    const items = query?.state.data as CachedContentItem[] | undefined;

    if (!Array.isArray(items)) return;
    found = true;
    items.forEach((item) => {
      if (!byId.has(item.id)) byId.set(item.id, item);
    });
  });

  return found ? [...byId.values()] : null;
}

function collectCachedSubjects(cache: QueryCache): CachedMySubject[] {
  const subjects = new Map<string, CachedCatalogSubject>();

  cache.findAll({ queryKey: ['catalog', 'subjects'] }).forEach((query) => {
    const list = query.state.data;
    if (!Array.isArray(list)) return;

    list.forEach((value) => {
      const subject = value as CachedCatalogSubject;
      if (subject?.id && !subjects.has(subject.id)) {
        subjects.set(subject.id, subject);
      }
    });
  });

  const result: CachedMySubject[] = [];

  subjects.forEach((subject) => {
    const items = readContentItems(cache, subject.id);
    if (!items) return;

    const accessible = items.filter(isAccessible);
    if (accessible.length === 0) return;

    result.push({
      id: subject.id,
      title: subject.name,
      year: subject.year,
      half: subject.half,
      access: accessible.length === items.length ? 'open' : 'partial',
      accessibleCount: accessible.length,
      totalCount: items.length,
    });
  });

  return result.sort(
    (a, b) =>
      a.year - b.year ||
      a.half - b.half ||
      a.title.localeCompare(b.title, 'ar')
  );
}

function sameSubjects(a: CachedMySubject[], b: CachedMySubject[]) {
  if (a.length !== b.length) return false;

  return a.every((item, index) => {
    const other = b[index];
    return (
      item.id === other.id &&
      item.title === other.title &&
      item.access === other.access &&
      item.accessibleCount === other.accessibleCount &&
      item.totalCount === other.totalCount
    );
  });
}

export function useCachedMySubjects() {
  const queryClient = useQueryClient();
  const [subjects, setSubjects] = useState<CachedMySubject[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const cache = queryClient.getQueryCache();

    const read = () => {
      const next = collectCachedSubjects(cache);
      if (!active) return;
      setSubjects((previous) =>
        sameSubjects(previous, next) ? previous : next
      );
      setReady(true);
    };

    read();

    const unsubscribe = cache.subscribe((event) => {
      // Other features build their own queries during render. Ignore those,
      // and never set state inside the synchronous notification itself.
      if (event.query.queryKey[0] !== 'catalog') return;
      if (timer) return;

      timer = setTimeout(() => {
        timer = null;
        read();
      }, 0);
    });

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
      unsubscribe();
    };
  }, [queryClient]);

  return { subjects, ready };
}
