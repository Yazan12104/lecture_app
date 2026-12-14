import type { RootStackScreenProps } from "@/navigation/types";
import {
  Badge,
  Card,
  ErrorState,
  LoadingState,
  Screen,
  Text,
} from "@/shared/components";
import { spacing } from "@/shared/theme";
import { apiErrorCopy } from "@/shared/utils";
import { StyleSheet, View } from "react-native";
import { usePayment } from "../hooks";

export function OrderDetailScreen({
  route,
}: RootStackScreenProps<"OrderDetail">) {
  const query = usePayment(route.params.paymentId);
  const payment = query.data;
  if (query.isPending)
    return (
      <Screen padded>
        <LoadingState />
      </Screen>
    );
  if (query.isError || !payment)
    return (
      <Screen padded>
        <ErrorState
          {...apiErrorCopy(query.error)}
          onRetry={() => void query.refetch()}
        />
      </Screen>
    );
  const status =
    payment.status === "pending"
      ? "قيد المراجعة"
      : payment.status === "verified"
        ? "تمت_الموافقة"
        : "مرفوض";
  return (
    <Screen scroll padded>
      <Text variant="title">تفاصيل الطلب</Text>
      <Card style={styles.card}>
        <Text variant="subtitle">
          {payment.table_name === "packages" ? "باقة تعليمية" : "محتوى تعليمي"}
        </Text>
        <Badge
          label={status}
          tone={
            payment.status === "pending"
              ? "warning"
              : payment.status === "verified"
                ? "success"
                : "danger"
          }
        />
        <Text variant="caption">{payment.id}</Text>
      </Card>
      <View style={styles.timeline}>
        <Text variant="body">مرجع الدفع: {payment.payment_reference}</Text>
      </View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  card: { gap: spacing.sm, marginVertical: spacing.xl },
  timeline: { gap: spacing.lg, marginTop: spacing.lg },
});
