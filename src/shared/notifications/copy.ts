import type { NotificationType } from './api';

export const notificationsCopy = {
  title: 'الإشعارات',
  subtitle: 'الإعلانات والعروض الجديدة',
  emptyTitle: 'لا توجد إشعارات',
  emptyBody: 'عند نشر إعلان جديد سيظهر هنا.',
  loadMore: 'عرض المزيد',
  viewPackage: 'عرض الباقة',
  types: {
    general: 'إعلان عام',
    package_offer: 'عرض باقة',
  } satisfies Record<NotificationType, string>,
  a11y: {
    bell: 'الإشعارات',
    unread: (count: number) => {
      if (count === 1) return 'إشعار واحد غير مقروء';
      if (count === 2) return 'إشعاران غير مقروءان';
      if (count <= 10) return `${count} إشعارات غير مقروءة`;
      return `${count} إشعارًا غير مقروء`;
    },
  },
} as const;
