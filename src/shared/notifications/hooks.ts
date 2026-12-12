import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { useIsVerified, useSession } from '@/shared/store/session';

import { listNotifications, type AppNotification } from './api';
import { useSeenState, type SeenMark } from './seen';

export const NOTIFICATIONS_PAGE_SIZE = 20;

/**
 * Conservative on purpose: the backend rate limit is per IP, and many students
 * can share one campus NAT address.
 */
export const NOTIFICATIONS_POLL_MS = 3 * 60 * 1000;

export const notificationKeys = {
  feed: (limit: number) => ['notifications', 'feed', limit] as const,
};

export function useNotificationsFeed(
  limit = NOTIFICATIONS_PAGE_SIZE,
  {
    poll = false,
    windowFocus = true,
  }: { poll?: boolean; windowFocus?: boolean } = {}
) {
  const session = useSession();
  // Pending accounts are rejected by `/notifications`; do not even ask.
  const verified = useIsVerified();

  return useQuery({
    queryKey: notificationKeys.feed(limit),
    queryFn: () => listNotifications({ limit }),
    enabled: session !== null && verified,
    staleTime: 30_000,
    placeholderData: keepPreviousData,
    // Only the bell on the focused tab opts in, so resuming the app does not
    // fire one refetch per mounted tab.
    refetchOnWindowFocus: windowFocus,
    refetchInterval: poll ? NOTIFICATIONS_POLL_MS : false,
    refetchIntervalInBackground: false,
  });
}

export function isNewerThanMark(
  notification: AppNotification,
  mark: SeenMark | null
): boolean {
  if (!mark) return true;

  if (notification.created_at !== mark.createdAt) {
    return notification.created_at > mark.createdAt;
  }

  return notification.id > mark.id;
}

export function newestNotificationMark(
  items: AppNotification[]
): SeenMark | null {
  const first = items[0];
  return first ? { createdAt: first.created_at, id: first.id } : null;
}

/** Count of unread items on the first page, plus whether older pages may hide more. */
export function useUnreadCount(poll = false) {
  const session = useSession();
  const userId = session?.user.id ?? null;
  const { mark, ready } = useSeenState(userId);
  const query = useNotificationsFeed(NOTIFICATIONS_PAGE_SIZE, {
    poll,
    windowFocus: poll,
  });

  return useMemo(() => {
    if (!ready || !userId || !query.data || query.data.items.length === 0) {
      return { count: 0, more: false };
    }

    const unread = query.data.items.filter((item) =>
      isNewerThanMark(item, mark)
    );

    return {
      count: unread.length,
      more:
        unread.length === query.data.items.length &&
        query.data.pagination.total > query.data.items.length,
    };
  }, [mark, query.data, ready, userId]);
}
