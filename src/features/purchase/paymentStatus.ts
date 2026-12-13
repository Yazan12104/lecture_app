import type { Payment } from './api';

/**
 * Latest payment request for a package.
 *
 * `GET /payments/my` returns rows newest-first, so the first match is the
 * current state: pending while the admin reviews it, verified after approval,
 * and rejected when the student may pay again.
 */
export function getPackagePayment(
  payments: Payment[] | undefined,
  packageId: string
): Payment | null {
  return (
    payments?.find(
      (row) => row.table_name === 'packages' && row.item_id === packageId
    ) ?? null
  );
}
