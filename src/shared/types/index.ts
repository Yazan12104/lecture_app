export type Id = string;

export type ContentType =
  | 'emergency_plan'
  | 'summary'
  | 'past_exam'
  | 'question_bank';

export type ContentSection =
  | 'emergency_plans'
  | 'summaries'
  | 'past_exams'
  | 'question_bank';

export type PdfContentType = Extract<
  ContentType,
  'emergency_plan' | 'summary'
>;

export type HtmlContentType = Extract<ContentType, 'past_exam' | 'question_bank'>;

export type AccessStatus =
  | 'free'
  | 'partial'
  | 'locked'
  | 'pending'
  | 'unlocked';

export type LockReason = 'paid' | 'not_enrolled' | 'revoked';

export type OrderStatus =
  | 'awaiting_payment'
  | 'pending_review'
  | 'approved'
  | 'rejected'
  | 'expired';

export type User = {
  id: Id;
  name: string;
  phone: string;
  email?: string;
  createdAt: string;
};

/** Shape returned by the backend for a student account. */
export type StudentUser = {
  id: Id;
  first_name: string;
  last_name: string;
  phone: string;
  role: string;
  is_verified: boolean;
};

/**
 * A persisted student session: the access token, the refresh token that
 * renews it, and the account they belong to. `refreshToken` is missing for
 * sessions that started before refresh tokens existed (they end at the next 401).
 */
export type AuthSession = {
  token: string;
  refreshToken?: string;
  user: StudentUser;
};

export type Year = {
  id: Id;
  title: string;
  /** 1-based position chosen by the admin. */
  order: number;
  subjectCount?: number;
};

export type Semester = {
  id: Id;
  yearId: Id;
  title: string;
  order: number;
  subjectCount?: number;
};

export type SubjectAccess = {
  status: AccessStatus;
  /** Server-authored, localised description shown under the banner. */
  description: string;
  freeDocuments: number;
  includesSummaries: boolean;
  /** Minor units (piastres/santim). */
  price: number;
  currency: string;
  order?: {
    id: Id;
    code: string;
    status: OrderStatus;
  };
};

/**
 * Access is authoritative per item; `SubjectAccess` only describes the rule.
 * The client never computes locked/ unlocked itself.
 */
export type Subject = {
  id: Id;
  yearId: Id;
  semesterId: Id;
  code: string;
  title: string;
  credits: number;
  description?: string;
  /** D10: backend key, resolved by the local icon map. */
  iconKey: string;
  access: SubjectAccess;
};

export type ContentItem = {
  id: Id;
  subjectId: Id;
  type: ContentType;
  title: string;
  /** 1-based position inside its section. */
  index?: number;
  pageCount?: number;
  examYear?: number;
  examSession?: string;
  isAccessible: boolean;
  lockReason?: LockReason;
  progress?: ContentProgress;
};

export type ContentProgress = {
  contentId: Id;
  lastPage: number;
  updatedAt: string;
};

/** One MCQ from a past exam or a subject's question bank. */
export type QuizQuestion = {
  question: string;
  answers: string[];
  right_answer: string;
  hint?: string;
};

export type QuizPayload = {
  questions: QuizQuestion[];
};

export type QuizContentType = 'past_exam' | 'question_bank';

/** Local, per-user practice state for one exam or question bank. */
export type QuizProgress = {
  /** Question index → the answer text the student chose. */
  answers: Record<number, string>;
  /** Zero-based page of 10 questions. */
  page: number;
  updatedAt: string;
};

export type QuizProgressSummary = {
  answered: number;
  total: number | null;
};

export type SubjectSection = {
  section: ContentSection;
  type: ContentType;
  count: number;
  accessibleCount: number;
};

export type Paginated<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
};

export type SubjectOffer = {
  subjectId: Id;
  title: string;
  price: number;
  currency: string;
  benefits: string[];
  freeRule: string;
};

export type PaymentConfig = {
  accountName: string;
  accountNumber: string;
  /** QR payload or image URL; empty when only the number is available. */
  qrPayload?: string;
  instructions: string[];
  currency: string;
};
