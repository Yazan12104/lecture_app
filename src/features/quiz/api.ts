import { ApiError, api } from '@/shared/api';
import type { QuizContentType, QuizPayload, QuizQuestion } from '@/shared/types';

type Envelope<T> = {
  success: boolean;
  data: T;
  error?: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

/** Past exams and question banks use the same MCQ shape. */
function normalizeQuestion(value: unknown): QuizQuestion | null {
  const record = asRecord(value);
  if (!record) return null;

  const question =
    typeof record.question === 'string' ? record.question.trim() : '';
  const right =
    typeof record.right_answer === 'string' ? record.right_answer.trim() : '';
  const hint = typeof record.hint === 'string' ? record.hint.trim() : '';

  if (!question || !right) return null;

  const answers = Array.isArray(record.answers)
    ? record.answers
        .filter((answer): answer is string => typeof answer === 'string')
        .map((answer) => answer.trim())
        .filter(Boolean)
    : [];

  if (answers.length < 2) return null;

  // A right answer that is not one of the options would be unanswerable.
  const rightAnswer = answers.find((answer) => answer === right);
  if (!rightAnswer) return null;

  return {
    question,
    answers,
    right_answer: rightAnswer,
    ...(hint ? { hint } : {}),
  };
}

function extractQuestions(payload: unknown): unknown[] | null {
  if (Array.isArray(payload)) return payload;
  const record = asRecord(payload);
  return record && Array.isArray(record.questions) ? record.questions : null;
}

export function normalizeQuizPayload(payload: unknown): QuizPayload {
  const list = extractQuestions(payload);

  if (!list) {
    throw new ApiError('Unexpected quiz payload', {
      code: 'PARSE',
      details: payload,
    });
  }

  const normalized = list.map(normalizeQuestion);
  const questions = normalized.filter(
    (question): question is QuizQuestion => question !== null
  );

  if (__DEV__ && questions.length !== list.length) {
    console.warn(
      `[quiz] skipped ${list.length - questions.length} question(s) with missing text, fewer than two options, or a right_answer that is not one of the options`
    );
  }

  return { questions };
}

export async function fetchQuiz(
  type: QuizContentType,
  contentId: string
): Promise<QuizPayload> {
  if (type === 'past_exam') {
    // GET /past-exams/:id → data.questions = { questions: [...] }
    const response = await api.get<Envelope<{ questions?: unknown }>>(
      `/past-exams/${contentId}`
    );
    return normalizeQuizPayload(response.data?.questions);
  }

  // GET /questions-banks/:id → data.questions = { questions: [...] }
  const response = await api.get<Envelope<{ questions?: unknown }>>(
    `/questions-banks/${contentId}`
  );
  return normalizeQuizPayload(response.data?.questions);
}
