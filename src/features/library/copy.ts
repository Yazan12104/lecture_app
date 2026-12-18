function itemsLabel(count: number) {
  if (count === 1) return 'عنصر واحد متاح';
  if (count === 2) return 'عنصران متاحان';
  if (count >= 3 && count <= 10) return `${count} عناصر متاحة`;
  return `${count} عنصراً متاحاً`;
}

export const libraryCopy = {
  summaryTitle: 'موادك المحفوظة',
  summaryBody: 'المواد التي فتحتها ويحتوي محتواها المخزّن على عناصر متاحة لك.',
  savedSubjects: 'مواد محفوظة',
  availableItems: itemsLabel,
  sectionTitle: 'قائمة المواد',
  emptyTitle: 'لا مواد محفوظة بعد',
  emptyBody: 'افتح مادة من التصفح لتظهر هنا مع محتواها المتاح.',
  open: 'مفتوحة بالكامل',
  partial: 'وصول جزئي',
  availableOf: (available: number, total: number) =>
    `${available} من ${total} عنصر متاح`,
} as const;
