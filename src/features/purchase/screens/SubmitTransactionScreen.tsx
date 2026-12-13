import { useRef, useState } from 'react';

import type { RootStackScreenProps } from '@/navigation/types';
import { ApiError } from '@/shared/api';
import { Button, Screen, Text, TextField } from '@/shared/components';
import { spacing } from '@/shared/theme';

import { listMyPayments } from '../api';
import { useCreatePayment } from '../hooks';

/** The backend stores aliases such as `summaries` as `summuries`. */
const TABLE_ALIASES: Record<string, string> = {
  summaries: 'summuries',
  summuries: 'summuries',
  emergency_plans: 'emergency_plan',
  emergency_plan: 'emergency_plan',
  past_exams: 'past_exams',
  questions_banks: 'questions_banks',
  packages: 'packages',
};

function normalizeTableName(tableName: string) {
  const key = tableName.trim().toLowerCase();
  return TABLE_ALIASES[key] ?? key;
}

function isDuplicatePending(error: unknown) {
  return error instanceof ApiError && error.status === 409;
}

function isUncertainFailure(error: unknown) {
  if (!(error instanceof ApiError)) return false;
  if (error.code === 'NETWORK' || error.code === 'TIMEOUT') return true;
  // Gateway/server failures can also happen after the payment was stored.
  return typeof error.status === 'number' && error.status >= 500;
}

export function SubmitTransactionScreen({
  navigation,
  route,
}: RootStackScreenProps<'SubmitTransaction'>) {
  const { tableName, itemId } = route.params;
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');
  const [showOrdersAction, setShowOrdersAction] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // A ref locks synchronously, before React can re-render the button into its
  // loading state, so two taps in the same frame still send one request.
  const inFlight = useRef(false);
  const create = useCreatePayment();

  const openOrders = () => {
    navigation.navigate('Main', {
      screen: 'OrdersTab',
      params: { screen: 'Orders' },
    });
  };

  /**
   * The server may already hold a pending request for this item, for example
   * when an earlier attempt was accepted but its response was lost. Reconcile
   * with the server and open that request instead of asking for a new payment.
   */
  const openPendingPayment = async () => {
    try {
      const payments = await listMyPayments({ limit: 100 });
      const targetTable = normalizeTableName(tableName);
      const pending = payments.find(
        (payment) =>
          payment.status === 'pending' &&
          payment.item_id === itemId &&
          normalizeTableName(payment.table_name) === targetTable
      );

      if (!pending) return false;

      navigation.replace('OrderSubmitted', { paymentId: pending.id });
      return true;
    } catch {
      // If the lookup itself fails, fall through to the error message below.
      return false;
    }
  };

  const submit = async () => {
    if (inFlight.current) return;

    const payment_reference = reference.trim();
    if (!payment_reference) {
      setError('أدخل مرجع الدفع.');
      return;
    }

    inFlight.current = true;
    setSubmitting(true);
    setError('');
    setShowOrdersAction(false);

    try {
      const payment = await create.mutateAsync({
        table_name: tableName,
        item_id: itemId,
        payment_reference,
      });
      navigation.replace('OrderSubmitted', { paymentId: payment.id });
    } catch (err) {
      // A duplicate (409) or a dropped connection can both mean the request
      // already exists on the server. Never invite a second payment blindly.
      if (
        (isDuplicatePending(err) || isUncertainFailure(err)) &&
        (await openPendingPayment())
      ) {
        return;
      }

      if (isDuplicatePending(err)) {
        setError(
          'يوجد طلب قيد المراجعة لهذا المحتوى بالفعل. يمكنك متابعة حالته من صفحة «طلباتي».'
        );
        setShowOrdersAction(true);
      } else if (isUncertainFailure(err)) {
        setError(
          'تعذّر تأكيد إرسال الطلب بسبب مشكلة في الشبكة. راجع «طلباتي» قبل إعادة المحاولة حتى لا تدفع مرتين.'
        );
        setShowOrdersAction(true);
      } else {
        setError('تعذّر إرسال الطلب. حاول مرة أخرى.');
      }
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  };

  return (
    <Screen scroll padded contentStyle={{ gap: spacing.lg }}>
      <Text variant="title">أدخل مرجع الدفع</Text>
      <Text variant="body">أدخل رقم العملية أو اسم الحساب المرسل منه.</Text>
      <TextField
        label="مرجع الدفع"
        value={reference}
        onChangeText={(value) => {
          setReference(value);
          setError('');
          setShowOrdersAction(false);
        }}
        error={error || undefined}
        placeholder="مثال: TXN-123456"
        editable={!submitting}
      />
      <Button
        label={submitting ? 'جارٍ إرسال الطلب…' : 'إرسال للمراجعة'}
        onPress={() => void submit()}
        loading={submitting}
        disabled={submitting}
        fullWidth
        size="lg"
      />
      {showOrdersAction ? (
        <Button
          label="عرض طلباتي"
          onPress={openOrders}
          variant="ghost"
          fullWidth
        />
      ) : null}
    </Screen>
  );
}
