import { z } from 'zod';

import {
  getSyrianPhoneNumberValidationError,
  normalizeSyrianPhone,
} from '@/shared/utils';

import type { UniversityCard } from './api';
import { authCopy } from './copy';
import { evaluatePasswordRules } from './password';

const copy = authCopy.register.validation;

const NAME_MIN_LENGTH = 2;
// ASCII and Arabic-Indic digits.
const HAS_DIGIT = /[0-9٠-٩۰-۹]/;

function nameSchema(messages: {
  required: string;
  tooShort: string;
}) {
  return z
    .string()
    .trim()
    .min(1, messages.required)
    .min(NAME_MIN_LENGTH, messages.tooShort)
    .refine((value) => !HAS_DIGIT.test(value), copy.nameNoDigits);
}

export const firstNameSchema = nameSchema(copy.firstName);
export const lastNameSchema = nameSchema(copy.lastName);

/** Syrian mobile only; the output is the canonical `09XXXXXXXX` form. */
export const phoneSchema = z
  .string()
  .superRefine((value, ctx) => {
    const message = getSyrianPhoneNumberValidationError(value);
    if (message) ctx.addIssue({ code: z.ZodIssueCode.custom, message });
  })
  .transform(normalizeSyrianPhone);

export const passwordSchema = z.string().superRefine((value, ctx) => {
  if (value.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: authCopy.password.required,
    });
    return;
  }

  const failed = evaluatePasswordRules(value).find((rule) => !rule.passed);
  if (failed) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: failed.message });
  }
});

const cardSchema = z
  .custom<UniversityCard | null>(
    (value) =>
      typeof value === 'object' &&
      value !== null &&
      typeof (value as UniversityCard).uri === 'string',
    { message: authCopy.register.cardRequired }
  )
  .transform((value) => value as UniversityCard);

export const registerSchema = z.object({
  firstName: firstNameSchema,
  lastName: lastNameSchema,
  phone: phoneSchema,
  password: passwordSchema,
  card: cardSchema,
});

export type RegisterFormValues = z.input<typeof registerSchema>;
export type RegisterFormData = z.output<typeof registerSchema>;
