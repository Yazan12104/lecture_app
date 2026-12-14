import { z } from 'zod';

import {
  getSyrianPhoneNumberValidationError,
  normalizeSyrianPhone,
} from '@/shared/utils';

import { profileCopy } from './copy';

const copy = profileCopy.editProfile.validation;

const NAME_MIN_LENGTH = 2;
// ASCII and Arabic-Indic digits.
const HAS_DIGIT = /[0-9٠-٩۰-۹]/;

const LETTER = /[A-Za-z؀-ۿ]/;
const PASSWORD_MIN_LENGTH = 8;

function nameSchema(messages: { required: string; tooShort: string }) {
  return z
    .string()
    .trim()
    .min(1, messages.required)
    .min(NAME_MIN_LENGTH, messages.tooShort)
    .refine((value) => !HAS_DIGIT.test(value), copy.nameNoDigits);
}

const firstNameSchema = nameSchema(copy.firstName);
const lastNameSchema = nameSchema(copy.lastName);

/** Syrian mobile only; the output is the canonical `09XXXXXXXX` form. */
const phoneSchema = z
  .string()
  .superRefine((value, ctx) => {
    const message = getSyrianPhoneNumberValidationError(value);
    if (message) ctx.addIssue({ code: z.ZodIssueCode.custom, message });
  })
  .transform(normalizeSyrianPhone);

/** First unmet password rule, in the same order as registration. */
function passwordRuleError(password: string): string | null {
  if (password.length < PASSWORD_MIN_LENGTH) return copy.passwordTooShort;
  if (!LETTER.test(password)) return copy.passwordNeedsLetter;
  if (!HAS_DIGIT.test(password)) return copy.passwordNeedsDigit;
  return null;
}

/**
 * Profile details are always required. The three password fields are optional
 * as a group: either all three are empty (keep the current password) or the
 * student is asking to change it, in which case every field is validated.
 */
export const editProfileSchema = z
  .object({
    firstName: firstNameSchema,
    lastName: lastNameSchema,
    phone: phoneSchema,
    currentPassword: z.string(),
    newPassword: z.string(),
    confirmPassword: z.string(),
  })
  .superRefine((values, ctx) => {
    const changingPassword = Boolean(
      values.currentPassword ||
        values.newPassword ||
        values.confirmPassword
    );
    if (!changingPassword) return;

    if (!values.currentPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['currentPassword'],
        message: copy.currentPasswordRequired,
      });
    }

    if (!values.newPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['newPassword'],
        message: copy.newPasswordRequired,
      });
    } else {
      const message = passwordRuleError(values.newPassword);
      if (message) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['newPassword'],
          message,
        });
      }
    }

    if (!values.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmPassword'],
        message: copy.confirmPasswordRequired,
      });
    } else if (values.confirmPassword !== values.newPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmPassword'],
        message: copy.passwordMismatch,
      });
    }
  });

export type EditProfileFormValues = z.input<typeof editProfileSchema>;
