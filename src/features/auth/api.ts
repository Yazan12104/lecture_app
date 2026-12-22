import { File as ExpoFile } from 'expo-file-system';

import { api } from '@/shared/api';
import type { AuthSession, StudentUser } from '@/shared/types';
import {
  normalizeSyrianPhone,
  validateSyrianPhoneNumber,
} from '@/shared/utils';

type Envelope<T> = {
  success: boolean;
  data: T;
  error?: string;
};

export type LoginInput = {
  phone: string;
  password: string;
};

export type UniversityCard = {
  uri: string;
  name: string;
  type: string;
  /** Present on web, where the picker returns a real File/blob. */
  file?: Blob;
};

export type RegisterInput = {
  firstName: string;
  lastName: string;
  phone: string;
  password: string;
  universityCard: UniversityCard;
};

type LoginPayload = StudentUser & { token: string; refresh_token?: string };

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

export async function loginStudent(input: LoginInput): Promise<AuthSession> {
  const response = await api.post<Envelope<LoginPayload>>(
    '/auth/login',
    { phone: toServerPhone(input.phone), password: input.password },
    { auth: false }
  );

  const { token, refresh_token: refreshToken, ...user } = response.data;
  return { token, refreshToken, user };
}

export async function registerStudent(
  input: RegisterInput
): Promise<StudentUser> {
  const form = new FormData();
  form.append('first_name', input.firstName.trim());
  form.append('last_name', input.lastName.trim());
  form.append('phone', toServerPhone(input.phone));
  form.append('password', input.password);

  const card = input.universityCard;
  if (card.file) {
    form.append('university_card', card.file, card.name);
  } else {
    // Expo SDK 58's fetch no longer accepts React Native's
    // `{ uri, name, type }` file descriptor. It does accept any part with a
    // `bytes()` method, which expo-file-system's File provides.
    const file = new ExpoFile(card.uri);
    form.append(
      'university_card',
      {
        name: card.name,
        type: card.type,
        bytes: () => file.bytes(),
      } as unknown as Blob
    );
  }

  const response = await api.post<Envelope<StudentUser>>(
    '/auth/register',
    form,
    { auth: false }
  );

  return response.data;
}

export async function fetchCurrentUser(): Promise<StudentUser> {
  const response = await api.get<Envelope<StudentUser>>('/me');
  return response.data;
}
