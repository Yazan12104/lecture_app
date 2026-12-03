export type OrderFilter = 'all' | 'pending' | 'approved' | 'rejected';

export type PurchaseOrder = {
  id: string;
  code: string;
  subject: string;
  amount: number;
  currency: string;
  status: 'pending_review' | 'approved' | 'rejected';
  date: string;
};

export const orders: PurchaseOrder[] = [
  {
    id: 'order-psych-1',
    code: 'ORD-1042',
    subject: 'علم النفس العام',
    amount: 25000,
    currency: 'ETB',
    status: 'pending_review',
    date: '2 ديسمبر 2026',
  },
  {
    id: 'order-psych-2',
    code: 'ORD-0987',
    subject: 'علم النفس الفسيولوجي',
    amount: 25000,
    currency: 'ETB',
    status: 'approved',
    date: '18 نوفمبر 2026',
  },
  {
    id: 'order-psych-3',
    code: 'ORD-0811',
    subject: 'علم النفس الاجتماعي',
    amount: 25000,
    currency: 'ETB',
    status: 'rejected',
    date: '4 نوفمبر 2026',
  },
];
