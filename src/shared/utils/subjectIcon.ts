import type { IoniconName } from '@/shared/components';

/**
 * D10: the backend sends an icon key; the app owns the glyph mapping.
 * Unknown keys fall back to a neutral book icon instead of breaking a row.
 */
const icons: Record<string, IoniconName> = {
  brain: 'bulb-outline',
  people: 'people-outline',
  pulse: 'pulse-outline',
  book: 'book-outline',
  flask: 'flask-outline',
  chart: 'stats-chart-outline',
};

export function subjectIcon(key: string): IoniconName {
  return icons[key] ?? 'book-outline';
}
