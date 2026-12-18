export const homeCopy = {
  greeting: (name: string) => (name ? `مرحباً، ${name}` : 'مرحباً بك'),
  subtitle: 'جاهز لجلسة دراسة جديدة؟',
  searchPlaceholder: 'ابحث عن مادة أو ملف',
  continueTitle: 'تابع من حيث توقفت',
  continueProgress: (percent: number) => `أكملت ${percent}%`,
  mySubjects: 'موادي',
  seeAll: 'عرض الكل',
  openSubject: 'مادة مفتوحة',
  partialSubject: 'وصول جزئي',
  emptySubjectsTitle: 'لا مواد محفوظة بعد',
  emptySubjectsBody: 'افتح مادة من التصفح لتظهر هنا مع محتواها المتاح.',
  searchA11y: 'فتح البحث',
} as const;
