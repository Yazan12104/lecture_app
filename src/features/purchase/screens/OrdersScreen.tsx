import type { OrdersStackScreenProps } from '@/navigation/types';
import { Badge, Card, EmptyState, ErrorState, LoadingState, Screen, Text } from '@/shared/components';
import { spacing } from '@/shared/theme';
import { apiErrorCopy } from '@/shared/utils';
import { View } from 'react-native';
import { useMyPayments } from '../hooks';

export function OrdersScreen({ navigation }: OrdersStackScreenProps<'Orders'>) {
  const query = useMyPayments();
  if (query.isPending) return <Screen padded><LoadingState /></Screen>;
  if (query.isError) return <Screen padded><ErrorState {...apiErrorCopy(query.error)} onRetry={() => void query.refetch()} /></Screen>;
  const payments = query.data ?? [];
  return <Screen scroll padded contentStyle={{ gap: spacing.md }}><Text variant="title">طلباتي</Text>{payments.length === 0 ? <EmptyState brand title="لا توجد طلبات هنا" body="ستظهر طلبات الدفع بعد إرسالها." /> : payments.map(payment => <Card key={payment.id} onPress={() => navigation.getParent()?.getParent()?.navigate('OrderDetail', { paymentId: payment.id })}><View style={{ gap: spacing.xs }}><Text variant="bodyStrong">{payment.table_name === 'packages' ? 'باقة تعليمية' : 'محتوى تعليمي'}</Text><Badge label={payment.status === 'pending' ? 'قيد المراجعة' : payment.status === 'verified' ? 'تمت الموافقة' : 'مرفوض'} tone={payment.status === 'pending' ? 'warning' : payment.status === 'verified' ? 'success' : 'danger'} /><Text variant="caption">{payment.created_at}</Text></View></Card>)}</Screen>;
}
