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
    emptyTitle: 'لا توجد فصول بعد',
    emptyBody: 'ستظهر الفصول هنا عند إضافتها من الإدارة.',
  },
  subjects: {
    fallbackLabel: 'الفصل الأول',
    subtitle: 'المواد المتاحة في هذا الفصل',
    searchPlaceholder: 'ابحث عن مادة',
    resultCount: (count: number) =>
      count === 1 ? 'مادة واحدة' : count === 2 ? 'مادتان' : `${count} مواد`,
    emptyTitle: 'لا توجد مواد',
    emptyBody: 'لم تتم إضافة مواد إلى هذا الفصل بعد.',
    noResultsTitle: 'لا توجد نتائج',
    noResultsBody: 'جرّب اسماً آخر للمادة.',
    meta: (yearLabel: string, halfLabel: string) =>
      `${yearLabel} · ${halfLabel}`,
  },
  detail: {
    summaryTitle: 'محتوى المادة',
    summaryBody:
      'ملخصات وخطط طوارئ بصيغة PDF، وامتحانات سابقة وبنوك أسئلة تفاعلية.',
    summaryEmpty: 'لم تتم إضافة محتوى لهذه المادة بعد.',
    summaryAvailable: (available: number, total: number) =>
      total === 0 ? 'لا يوجد محتوى' : `المتاح ${available} من أصل ${total} عنصراً`,
    sections: {
      emergency_plans: 'خطط الطوارئ',
      summaries: 'الملخصات',
      past_exams: 'أسئلة امتحانات',
      question_bank: 'بنوك الأسئلة',
    },
    sectionHints: {
      emergency_plans: (count: number, locked: number) =>
        fileCount(count, locked),
      summaries: (count: number, locked: number) => fileCount(count, locked),
      past_exams: (count: number, locked: number) =>
        examCount(count, locked),
      question_bank: (count: number, locked: number) =>
        bankCount(count, locked),
    },
    unavailableTitle: 'هذا القسم غير متوفر',
    unavailableBody: 'لم تتم إضافة محتوى إلى هذا القسم بعد.',
    lockedTitle: 'هذا المحتوى مقفل',
    lockedBody:
      'لا يمكن فتح هذا المحتوى حالياً. سيُتاح عند تفعيل الوصول إلى المادة.',
  },
  contentList: {
    fallbackTitle: 'المحتوى',
    fallbackItemTitle: 'محتوى',
    lockedBadge: 'مقفل',
    priceLabel: 'سعر المحتوى',
    buyAction: 'شراء هذا المحتوى',
    emptyTitle: 'لا يوجد محتوى',
    emptyBody: 'لم تتم إضافة محتوى إلى هذا القسم بعد.',
    sheetTitle: 'هذا المحتوى مقفل',
    sheetBody:
      'لا يمكن فتح هذا المحتوى حالياً. سيُتاح عند تفعيل الوصول إلى المادة.',
    closeAction: 'حسناً',
    progress: {
      answeredOf: (answered: number, total: number) =>
        `أجبت ${answered} من ${total}`,
      answered: (answered: number) => `أجبت ${answered} سؤالاً`,
    },
  },
  search: {
    placeholder: 'ابحث عن مادة',
    hintTitle: 'ابحث في مكتبتك',
    hintBody: 'اكتب اسم المادة للوصول السريع.',
    resultsTitle: 'نتائج البحث',
    allTitle: 'جميع المواد',
    emptyTitle: 'لا توجد نتائج',
    emptyBody: 'جرّب اسماً آخر للمادة.',
    a11yField: 'حقل البحث',
  },
} as const;

function fileCount(count: number, locked: number): string {
  const base =
    count === 0
      ? 'لا توجد ملفات'
      : count === 1
        ? 'ملف واحد'
        : count === 2
          ? 'ملفان'
          : count <= 10
            ? `${count} ملفات`
            : `${count} ملفاً`;

  return locked > 0 && count > 0 ? `${base} · ${locked} مقفل` : base;
}

function examCount(count: number, locked: number): string {
  const base =
    count === 0
      ? 'لا توجد نماذج'
      : count === 1
        ? 'نموذج واحد'
        : count === 2
          ? 'نموذجان'
          : count <= 10
            ? `${count} نماذج`
            : `${count} نموذجاً`;

  return locked > 0 && count > 0 ? `${base} · ${locked} مقفل` : base;
}

function bankCount(count: number, locked: number): string {
  const base =
    count === 0
      ? 'لا توجد بنوك'
      : count === 1
        ? 'بنك واحد'
        : count === 2
          ? 'بنكان'
          : count <= 10
            ? `${count} بنوك`
            : `${count} بنكاً`;

  return locked > 0 && count > 0 ? `${base} · ${locked} مقفل` : base;
}

/** Answered label for a quiz card; totals are only known after first open. */
export function contentProgressLabel(
  summary: { answered: number; total: number | null } | undefined
): string | undefined {
  if (!summary || summary.answered <= 0) return undefined;

  if (summary.total !== null) {
    return catalogCopy.contentList.progress.answeredOf(
      summary.answered,
      summary.total
    );
  }

  return catalogCopy.contentList.progress.answered(summary.answered);
}
