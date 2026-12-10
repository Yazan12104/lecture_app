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
    detailsAction: 'عرض التفاصيل',
    buyAction: 'شراء الباقة',
  },
  packageDetail: {
    fallbackTitle: 'تفاصيل الباقة',
    itemCount: (count: number) =>
      count === 0
        ? 'لا توجد محتويات'
        : count === 1
          ? 'محتوى واحد'
          : count === 2
            ? 'محتويان'
            : `${count} محتويات`,
    packagePrice: 'سعر الباقة',
    originalTotal: 'القيمة الإفرادية',
    savings: (amount: string, percent: number) => `توفير ${amount} (${percent}%)`,
    inactiveNotice: 'هذه الباقة غير متاحة للشراء حالياً.',
    alreadyOwnedAll: 'جميع محتويات هذه الباقة مفتوحة لديك بالفعل.',
    includedTitle: 'المحتويات المشمولة',
    emptyItems: 'لا توجد محتويات مضافة لهذه الباقة حالياً.',
    locked: 'مقفول',
    unlocked: 'مفتوح لك',
    originalPriceLabel: 'السعر الإفرادي',
    types: {
      summuries: 'ملخص',
      emergency_plan: 'خطة طوارئ',
      past_exams: 'دورة سابقة',
      questions_banks: 'بنك أسئلة',
      other: 'محتوى',
    },
  },
} as const;
