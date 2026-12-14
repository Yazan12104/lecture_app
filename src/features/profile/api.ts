import { api } from '@/shared/api';
import type { StudentUser } from '@/shared/types';
import {
  normalizeSyrianPhone,
  validateSyrianPhoneNumber,
} from '@/shared/utils';

type Envelope<T> = {
  success: boolean;
  data: T;
  error?: string;
};

export type ProfileInput = {
  firstName: string;
  lastName: string;
  phone: string;
};

export type PasswordInput = {
  currentPassword: string;
  newPassword: string;
};

/**
 * Accounts are stored in the canonical local form (09XXXXXXXX), so a Syrian
 * number typed as +963… or with spaces must be normalised before it is sent.
 * Anything else is passed through untouched and the server decides.
 */
function toServerPhone(phone: string): string {
  return validateSyrianPhoneNumber(phone)
    ? normalizeSyrianPhone(phone)
    : phone.trim();
}

export async function updateStudentProfile(
  input: ProfileInput
): Promise<StudentUser> {
  const response = await api.patch<Envelope<StudentUser>>('/me', {
    first_name: input.firstName.trim(),
    last_name: input.lastName.trim(),
    phone: toServerPhone(input.phone),
  });

  return response.data;
}

export async function changeStudentPassword(
  input: PasswordInput
): Promise<void> {
  await api.post<Envelope<{ success: boolean }>>('/auth/change-password', {
    current_password: input.currentPassword,
    new_password: input.newPassword,
  });
}
