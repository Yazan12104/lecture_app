import { api, ApiError } from '@/shared/api';
import type { ContentSection } from '@/shared/types';

type Envelope<T> = {
  success: boolean;
  data: T;
  error?: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

/** A subject as the backend exposes it: no codes, credits, or access fields. */
export type CatalogSubject = {
  id: string;
  name: string;
  year: number;
  half: number;
};

export type StudyMaterial = {
  id: string;
  title: string;
  description: string | null;
  subject_id: string;
  subject_name: string;
  is_locked: boolean;
  price: number;
  can_access?: boolean;
  file_url: string | null;
};

export type PastExam = {
  id: string;
  subject_id: string;
  title: string;
  is_locked: boolean;
  price: number;
  can_access?: boolean;
};

export type QuestionBank = {
  id: string;
  subject_id: string;
  is_locked: boolean;
  price: number;
  can_access?: boolean;
};

export type SubjectContent = {
  emergency_plans: StudyMaterial[];
  summaries: StudyMaterial[];
  past_exams: PastExam[];
  question_bank: QuestionBank | null;
};

export type CatalogContentItem = {
  id: string;
  title: string | null;
  locked: boolean;
  price: number;
};

export type SubjectFilters = {
  year?: number;
  half?: number;
  page?: number;
  limit?: number;
};

export type StudyMaterialKind = 'summuries' | 'emergency-plans';

const PAGE_LIMIT = 100;

export async function listSubjects(
  filters: SubjectFilters = {}
): Promise<CatalogSubject[]> {
  const response = await api.get<
    Envelope<{ subjects: CatalogSubject[]; pagination: Pagination }>
  >('/subjects', {
    query: {
      year: filters.year,
      half: filters.half,
      page: filters.page ?? 1,
      limit: filters.limit ?? PAGE_LIMIT,
    },
  });

  return response.data.subjects;
}

export async function getSubject(subjectId: string): Promise<CatalogSubject> {
  const response = await api.get<Envelope<CatalogSubject>>(
    `/subjects/${subjectId}`
  );
  return response.data;
}

export async function listStudyMaterials(
  kind: StudyMaterialKind,
  subjectId: string
): Promise<StudyMaterial[]> {
  const response = await api.get<
    Envelope<{ items: StudyMaterial[]; pagination: Pagination }>
  >(`/${kind}`, {
    query: { subject_id: subjectId, page: 1, limit: PAGE_LIMIT },
  });

  return response.data.items.map((item) => ({
    ...item,
    price: Number(item.price),
  }));
}

export async function listPastExams(subjectId: string): Promise<PastExam[]> {
  const response = await api.get<
    Envelope<{ past_exams: PastExam[]; pagination: Pagination }>
  >('/past-exams', {
    query: { subject_id: subjectId, page: 1, limit: PAGE_LIMIT },
  });

  return response.data.past_exams.map((item) => ({
    ...item,
    price: Number(item.price),
  }));
}

export async function getQuestionBank(
  subjectId: string
): Promise<QuestionBank | null> {
  try {
    const response = await api.get<Envelope<QuestionBank>>(
      `/questions-banks/subject/${subjectId}`
    );
    return { ...response.data, price: Number(response.data.price) };
  } catch (error) {
    // A subject may simply have no bank yet; that is not an error state.
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function getSubjectContent(
  subjectId: string
): Promise<SubjectContent> {
  const [emergencyPlans, summaries, pastExams, questionBank] = await Promise.all([
    listStudyMaterials('emergency-plans', subjectId),
    listStudyMaterials('summuries', subjectId),
    listPastExams(subjectId),
    getQuestionBank(subjectId),
  ]);

  return {
    emergency_plans: emergencyPlans,
    summaries,
    past_exams: pastExams,
    question_bank: questionBank,
  };
}

export async function listSectionContent(
  subjectId: string,
  section: ContentSection
): Promise<CatalogContentItem[]> {
  switch (section) {
    case 'emergency_plans': {
      const items = await listStudyMaterials('emergency-plans', subjectId);
      return items.map((item) => ({
        id: item.id,
        title: item.title,
        locked: item.is_locked && item.can_access !== true,
        price: item.price,
      }));
    }
    case 'summaries': {
      const items = await listStudyMaterials('summuries', subjectId);
      return items.map((item) => ({
        id: item.id,
        title: item.title,
        locked: item.is_locked && item.can_access !== true,
        price: item.price,
      }));
    }
    case 'past_exams': {
      const items = await listPastExams(subjectId);
      return items.map((item) => ({
        id: item.id,
        title: item.title,
        locked: item.is_locked && item.can_access !== true,
        price: item.price,
      }));
    }
    case 'question_bank': {
      const bank = await getQuestionBank(subjectId);
      return bank
        ? [{ id: bank.id, title: null, locked: bank.is_locked && bank.can_access !== true, price: bank.price }]
        : [];
    }
  }
}
