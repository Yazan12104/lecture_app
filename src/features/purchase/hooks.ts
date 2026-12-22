import { useFocusEffect } from '@react-navigation/native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef } from 'react';

import { invalidateAccessQueries, STATIC_STALE_MS } from '@/shared/api';

import { createPayment, getPackage, getPayment, getPaymentConfig, listMyPayments, listPackages } from './api';

/** Newest requests first; enough rows to still see an old verified package. */
const PAYMENTS_PAGE_SIZE = 100;

export const purchaseKeys = {
  payments: ['purchase', 'payments'] as const,
  payment: (id: string) => ['purchase', 'payments', id] as const,
  config: ['purchase', 'config'] as const,
  packages: ['purchase', 'packages'] as const,
  package: (id: string) => ['purchase', 'packages', id] as const,
};

export function usePaymentConfig() {
  return useQuery({ queryKey: purchaseKeys.config, queryFn: getPaymentConfig, staleTime: STATIC_STALE_MS });
}

export function useMyPayments() {
  const query = useQuery({
    queryKey: purchaseKeys.payments,
    queryFn: () => listMyPayments({ limit: PAYMENTS_PAGE_SIZE }),
    // The admin verifies or rejects requests outside the app, so payment
    // statuses must refresh whenever a screen mounts or the app returns.
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  const { refetch } = query;
  const skipFirstFocus = useRef(true);

  // An approved payment unlocks content, but every cached subject list still
  // says it is locked. When a payment turns up as verified that was not before,
  // drop that stale copy. The first data only sets the baseline.
  const knownVerified = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!query.data) return;

    const verified = new Set(
      query.data.filter((payment) => payment.status === 'verified').map((payment) => payment.id)
    );
    const previous = knownVerified.current;
    knownVerified.current = verified;

    if (previous && [...verified].some((id) => !previous.has(id))) {
      void invalidateAccessQueries();
    }
  }, [query.data]);

  // Tab and stack screens stay mounted, so coming back to a screen would
  // otherwise show the status the admin had already changed. The first focus
  // is the mount fetch itself, so only later focuses trigger another request.
  useFocusEffect(
    useCallback(() => {
      if (skipFirstFocus.current) {
        skipFirstFocus.current = false;
        return;
      }
      void refetch();
    }, [refetch])
  );

  return query;
}

export function usePayment(paymentId: string) {
  return useQuery({ queryKey: purchaseKeys.payment(paymentId), queryFn: () => getPayment(paymentId) });
}

export function usePackages() {
  return useQuery({ queryKey: purchaseKeys.packages, queryFn: listPackages, staleTime: STATIC_STALE_MS });
}

export function usePackage(packageId: string) {
  return useQuery({ queryKey: purchaseKeys.package(packageId), queryFn: () => getPackage(packageId), staleTime: STATIC_STALE_MS });
}

export function useCreatePayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPayment,
    onSuccess: () => {
      // A new request must appear in "طلباتي" even if that tab was cached.
      queryClient.invalidateQueries({ queryKey: purchaseKeys.payments });
    },
  });
}
