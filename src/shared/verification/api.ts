import { api } from '@/shared/api';
import type { StudentUser } from '@/shared/types';

type Envelope<T> = {
  success: boolean;
  data: T;
};

/**
 * `/me` is one of the two endpoints a pending student may call (the other is
 * logout), which makes it the only way to learn that an admin approved them.
 */
export async function fetchAccountStatus(): Promise<StudentUser> {
  const response = await api.get<Envelope<StudentUser>>('/me');
  return response.data;
}
