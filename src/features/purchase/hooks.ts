import { useMutation, useQuery } from '@tanstack/react-query';

import { createPayment, getPackage, getPayment, getPaymentConfig, listMyPayments, listPackages } from './api';

export const purchaseKeys = {
  payments: ['purchase', 'payments'] as const,
  payment: (id: string) => ['purchase', 'payments', id] as const,
  config: ['purchase', 'config'] as const,
  packages: ['purchase', 'packages'] as const,
  package: (id: string) => ['purchase', 'packages', id] as const,
};

export function usePaymentConfig() {
  return useQuery({ queryKey: purchaseKeys.config, queryFn: getPaymentConfig });
}

export function useMyPayments() {
  return useQuery({ queryKey: purchaseKeys.payments, queryFn: listMyPayments });
}

export function usePayment(paymentId: string) {
  return useQuery({ queryKey: purchaseKeys.payment(paymentId), queryFn: () => getPayment(paymentId) });
}

export function usePackages() {
  return useQuery({ queryKey: purchaseKeys.packages, queryFn: listPackages });
}

export function usePackage(packageId: string) {
  return useQuery({ queryKey: purchaseKeys.package(packageId), queryFn: () => getPackage(packageId) });
}

export function useCreatePayment() {
  return useMutation({ mutationFn: createPayment });
}
