import type { OrderFilter } from './data/mock';

export const purchaseCopy = {
  orders: {
    title: 'طلباتي',
    subtitle: 'تابع حالة طلباتك ومدفوعاتك',
    filters: {
      all: 'الكل',
      pending: 'قيد المراجعة',
      approved: 'مكتملة',
      rejected: 'مرفوضة',
    } satisfies Record<OrderFilter, string>,
    status: {
      pending_review: 'قيد مراجعة الدفع',
      approved: 'مكتملة',
      rejected: 'مرفوضة',
    },
    emptyTitle: 'لا توجد طلبات هنا',
    emptyBody: 'عند إرسال طلب جديد سيظهر هنا لمتابعة حالته.',
    emptyAction: 'تصفح المواد',
    resultCount: (count: number) =>
      count === 1 ? 'طلب واحد' : count === 2 ? 'طلبان' : `${count} طلبات`,
  },
  packages: {
    title: 'الباقات',
    subtitle: 'اختر باقة لفتح مجموعة من المحتويات دفعة واحدة',
  },
} as const;
