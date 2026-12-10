import { api } from '@/shared/api';

export type NotificationType = 'general' | 'package_offer';

/** One broadcast notification from `GET /api/notifications`. */
export type AppNotification = {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  package_id: string | null;
  package_title: string | null;
  created_at: string;
};

export type NotificationPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type NotificationPage = {
  items: AppNotification[];
  pagination: NotificationPagination;
};

type Envelope<T> = { success: boolean; data: T };

export async function listNotifications({
  page = 1,
  limit = 20,
}: {
  page?: number;
  limit?: number;
} = {}): Promise<NotificationPage> {
  const response = await api.get<Envelope<NotificationPage>>('/notifications', {
    query: { page, limit },
  });

  return response.data;
}
