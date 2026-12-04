import type { RootStackScreenProps } from "@/navigation/types";
import { Badge, Card, Screen, Text } from "@/shared/components";
import { spacing } from "@/shared/theme";
import { StyleSheet, View } from "react-native";
export function OrderDetailScreen({
  route,
}: RootStackScreenProps<"OrderDetail">) {
  return (
    <Screen scroll padded>
      <Text variant="title">تفاصيل الطلب</Text>
      <Card style={styles.card}>
        <Text variant="subtitle">علم النفس العام</Text>
        <Badge label="قيد المراجعة" tone="warning" />
        <Text variant="caption">{route.params.orderId.toUpperCase()}</Text>
      </Card>
      <Text variant="subtitle">حالة الطلب</Text>
      <View style={styles.timeline}>
        {[
          "تم إنشاء الطلب",
          "تم إرسال رقم التحويل",
          "بانتظار مراجعة الإدارة",
        ].map((item, index) => (
          <View key={item} style={styles.row}>
            <Text variant="bodyStrong">{index < 2 ? "✓" : "3"}</Text>
            <Text variant="body">{item}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  card: { gap: spacing.sm, marginVertical: spacing.xl },
  timeline: { gap: spacing.lg, marginTop: spacing.lg },
  row: { flexDirection: "row", gap: spacing.md },
});
