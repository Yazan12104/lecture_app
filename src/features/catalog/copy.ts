export const catalogCopy = {
  years: {
    title: 'اختر السنة الدراسية',
    subtitle: 'اختر السنة التي تريد متابعة موادها',
    subjectCount: (count: number) =>
      count === 1
        ? 'مادة واحدة'
        : count === 2
          ? 'مادتان دراسيتان'
          : `${count} مواد دراسية`,
    open: 'عرض الفصول',
  },
  semesters: {
    fallbackTitle: 'السنة الأولى',
    subtitle: 'اختر الفصل الدراسي',
    subjectCount: (count: number) =>
      count === 1
        ? 'مادة واحدة'
        : count === 2
          ? 'مادتان دراسيتان'
          : `${count} مواد دراسية`,
    fallbackLabel: 'الفصل الأول',
    emptyTitle: 'لا توجد فصول بعد',
    emptyBody: 'ستظهر الفصول هنا عند إضافتها من الإدارة.',
  },
  subjects: {
    fallbackLabel: 'الفصل الأول',
    subtitle: 'المواد المتاحة في هذا الفصل',
    searchPlaceholder: 'ابحث عن مادة أو رمز',
    resultCount: (count: number) =>
      count === 1 ? 'مادة واحدة' : count === 2 ? 'مادتان' : `${count} مواد`,
    emptyTitle: 'لا توجد نتائج',
    emptyBody: 'جرّب اسماً آخر أو رمز المادة.',
    open: 'مفتوحة',
    partial: 'وصول جزئي',
    pending: 'قيد المراجعة',
    locked: 'مقفلة',
    credits: (count: number) =>
      count === 1 ? 'ساعة واحدة' : count === 2 ? 'ساعتان' : `${count} ساعات`,
  },
  detail: {
    accessOpen: 'المادة مفتوحة',
    accessPartial: 'وصول جزئي للمحتوى',
    accessLocked: 'المادة مقفلة',
    accessPending: 'طلبك قيد المراجعة',
    progressTitle: 'تقدّمك في القراءة',
    progressValue: '4 من 20 ملفاً',
    unlockTitle: 'افتح جميع محتويات المادة',
    unlockBody: 'ملخصات، خطط طوارئ، أسئلة امتحانات وبنك أسئلة كامل.',
    unlockAction: 'فتح المادة',
    continueAction: 'تابع القراءة: خطة الطوارئ 4',
    sections: {
      emergency_plans: 'خطط الطوارئ',
      summaries: 'الملخصات',
      past_exams: 'أسئلة امتحانات',
      question_bank: 'بنك الأسئلة',
    },
    sectionHints: {
      emergency_plans: '12 ملفاً · 3 مجاناً',
      summaries: '8 ملفات · متاحة',
      past_exams: '5 نماذج',
      question_bank: 'تدريب تفاعلي',
    },
  },
  contentList: {
    fallbackTitle: 'المحتوى',
    pageCount: (count: number) => {
      if (count === 1) return 'صفحة واحدة';
      if (count === 2) return 'صفحتان';
      if (count <= 10) return `${count} صفحات`;
      return `${count} صفحة`;
    },
    lockedBadge: 'مقفل',
    itemPrefix: {
      emergency_plans: 'خطة الطوارئ',
      summaries: 'ملخص',
      past_exams: 'نموذج امتحان',
      question_bank: 'تدريب',
    },
    sheetTitle: 'هذا المحتوى يحتاج إلى فتح المادة',
    sheetBody:
      'افتح المادة لتحصل على جميع خطط الطوارئ والملخصات وبنك الأسئلة.',
    sheetAction: 'فتح المادة',
  },
  search: {
    placeholder: 'ابحث عن مادة أو رمز',
    hintTitle: 'ابحث في مكتبتك',
    hintBody: 'اكتب اسم المادة أو رمزها للوصول السريع.',
    resultsTitle: 'نتائج البحث',
    allTitle: 'جميع المواد',
    emptyTitle: 'لا توجد نتائج',
    emptyBody: 'جرّب اسماً آخر أو رمز المادة.',
    a11yField: 'حقل البحث',
  },
} as const;
