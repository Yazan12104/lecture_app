import { api } from '@/shared/api';

export type PaymentStatus = 'pending' | 'verified' | 'rejected';

export type Payment = {
  id: string;
  amount: number;
  table_name: string;
  item_id: string;
  payment_reference: string;
  status: PaymentStatus;
  created_at: string;
};

export type PaymentConfig = {
  qr_image_url: string | null;
  account_name: string;
  account_number: string;
  instructions: string | null;
  currency: string;
};

export type PackageContentTable =
  | 'summuries'
  | 'emergency_plan'
  | 'past_exams'
  | 'questions_banks';

export type PackageItem = {
  id: string;
  package_id?: string;
  table_name: PackageContentTable | (string & {});
  item_id: string;
  title: string;
  description: string | null;
  subject_id: string | null;
  subject_name: string | null;
  is_locked: boolean;
  original_price: number | null;
  sort_order: number;
};

export type PurchasePackage = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  is_active?: boolean;
  items_count?: number;
  items?: PackageItem[];
};

type Envelope<T> = { success: boolean; data: T };

export async function createPayment(input: {
  table_name: string;
  item_id: string;
  payment_reference: string;
}): Promise<Payment> {
  const response = await api.post<Envelope<Payment>>('/payments', input);
  return response.data;
}

export async function getPaymentConfig(): Promise<PaymentConfig> {
  const response = await api.get<Envelope<PaymentConfig>>('/payment-config');
  return response.data;
}

export async function listMyPayments(
  params: { page?: number; limit?: number } = {}
): Promise<Payment[]> {
  const response = await api.get<Envelope<{ items: Payment[] }>>(
    '/payments/my',
    { query: params }
  );
  return response.data.items;
}

export async function getPayment(paymentId: string): Promise<Payment> {
  const response = await api.get<Envelope<Payment>>(`/payments/my/${paymentId}`);
  return response.data;
}

export async function listPackages(): Promise<PurchasePackage[]> {
  const response = await api.get<Envelope<{ items: PurchasePackage[] }>>('/packages');
  return response.data.items;
}

export async function getPackage(packageId: string): Promise<PurchasePackage> {
  const response = await api.get<Envelope<PurchasePackage>>(`/packages/${packageId}`);
  return response.data;
}
