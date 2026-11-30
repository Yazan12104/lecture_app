import { commonCopy } from '@/shared/copy';

const latinNumbers = new Intl.NumberFormat('en-US');

export function formatNumber(value: number): string {
  return latinNumbers.format(value);
}

/**
 * Backend prices arrive in minor units (design doc §3.2).
 * Q7 is still open; v1 renders "250 ETB" with Latin digits.
 */
export function formatPrice(minorUnits: number, currency = 'ETB'): string {
  if (minorUnits <= 0) return commonCopy.pricing.free;
  return `${formatNumber(minorUnits / 100)} ${currency}`;
}

const dateFormatter = new Intl.DateTimeFormat('ar-ET-u-ca-gregory-nu-latn', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function formatDate(value: string | number | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return dateFormatter.format(date);
}

export function formatTime(value: string | number | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('ar-ET-u-ca-gregory-nu-latn', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatRelativeTime(
  value: string | number | Date,
  now: Date = new Date()
): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = now.getTime() - date.getTime();
  const minutes = Math.round(diffMs / 60_000);

  if (minutes < 1) return commonCopy.time.justNow;
  if (minutes < 60) return commonCopy.time.minutesAgo(minutes);

  const hours = Math.round(minutes / 60);
  if (hours < 24) return commonCopy.time.hoursAgo(hours);

  const days = Math.round(hours / 24);
  if (days < 30) return commonCopy.time.daysAgo(days);

  return formatDate(date);
}

export function formatPercent(ratio: number): string {
  return `${Math.round(Math.min(Math.max(ratio, 0), 1) * 100)}%`;
}
