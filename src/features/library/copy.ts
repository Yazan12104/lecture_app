export const libraryCopy = {
  summaryTitle: 'واصل تقدّمك',
  summaryBody: 'كل جلسة صغيرة تقرّبك من إتمام المادة.',
  average: 'متوسط التقدّم',
  subjectCount: (count: number) =>
    count === 1
      ? 'مادة واحدة قيد الدراسة'
      : count === 2
        ? 'مادتان قيد الدراسة'
        : `${count} مواد قيد الدراسة`,
  sectionTitle: 'موادي',
  emptyTitle: 'لا مواد بعد',
  emptyBody: 'عند فتح مادة أو الاشتراك بها ستظهر هنا لمتابعة تقدّمك.',
  open: 'مفتوحة بالكامل',
  partial: 'وصول جزئي',
  progress: (value: number) => `${value}%`,
} as const;
