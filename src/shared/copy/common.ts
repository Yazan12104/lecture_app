/**
 * Copy that every feature can reuse. Feature-specific strings live in
 * `features/<name>/copy.ts` — never inline Arabic in a screen.
 */
export const commonCopy = {
  appName: 'تطبيق علم النفس',
  pricing: {
    free: 'مجاناً',
    currency: 'SYP',
  },
  actions: {
    retry: 'إعادة المحاولة',
    back: 'رجوع',
    close: 'إغلاق',
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    save: 'حفظ',
    next: 'التالي',
    previous: 'السابق',
    done: 'تم',
    copy: 'نسخ',
    copied: 'تم النسخ',
    search: 'بحث',
    clear: 'مسح',
    seeAll: 'عرض الكل',
    tryAgain: 'حاول مرة أخرى',
    continue: 'متابعة',
    start: 'ابدأ',
  },
  states: {
    loading: 'جارٍ التحميل…',
    errorTitle: 'تعذّر إكمال العملية',
    errorBody: 'تحقّق من اتصالك بالإنترنت ثم حاول مرة أخرى.',
    emptyTitle: 'لا يوجد شيء هنا بعد',
    emptyBody: 'سيظهر المحتوى هنا عند توفّره.',
    offlineTitle: 'لا يوجد اتصال بالإنترنت',
    offlineBody: 'أعد الاتصال ثم حاول مرة أخرى.',
    unavailableTitle: 'الخدمة غير متاحة حالياً',
    unavailableBody: 'نعمل على تجهيز هذه الخدمة. حاول مرة أخرى لاحقاً.',
    rateLimitedTitle: 'طلبات كثيرة خلال وقت قصير',
    rateLimitedBody: 'انتظر قليلاً ثم حاول مرة أخرى.',
  },
  time: {
    justNow: 'الآن',
    minutesAgo: (minutes: number) => `منذ ${minutes} دقيقة`,
    hoursAgo: (hours: number) => `منذ ${hours} ساعة`,
    daysAgo: (days: number) => `منذ ${days} يوم`,
  },
  a11y: {
    back: 'رجوع',
    close: 'إغلاق',
    open: 'فتح',
    next: 'التالي',
    loading: 'جارٍ التحميل',
    error: 'خطأ',
    showPassword: 'إظهار كلمة المرور',
    hidePassword: 'إخفاء كلمة المرور',
  },
} as const;
