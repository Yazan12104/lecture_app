import type { RootStackScreenProps } from "@/navigation/types";
import { Button, Card, Screen, Text } from "@/shared/components";
import { colors, spacing } from "@/shared/theme";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
export function PaymentInstructionsScreen({
  navigation,
  route,
}: RootStackScreenProps<"PaymentInstructions">) {
  return (
    <Screen scroll padded>
      <Text variant="title">تعليمات الدفع</Text>
      <Card tone="primarySoft" style={styles.qr}>
        <Ionicons name="qr-code-outline" size={90} color={colors.navy} />
        <Text variant="caption">مكان رمز QR</Text>
      </Card>
      <Card style={styles.info}>
        <Text variant="label">رقم الحساب</Text>
        <Text variant="headline">0000 0000 0000</Text>
        <Text variant="label">المبلغ المطلوب</Text>
        <Text variant="subtitle">250 ETB</Text>
        <Text variant="caption">
          مرجع الطلب: {route.params.orderId.toUpperCase()}
        </Text>
      </Card>
      <View style={styles.steps}>
        {[
          "حوّل المبلغ إلى الحساب الظاهر أعلاه.",
          "احتفظ برقم العملية من التحويل.",
          "أدخله في الخطوة التالية للمراجعة.",
        ].map((item, index) => (
          <View key={item} style={styles.step}>
            <Text variant="bodyStrong" color={colors.primaryStrong}>
              {index + 1}
            </Text>
            <Text variant="body" style={styles.grow}>
              {item}
            </Text>
          </View>
        ))}
      </View>
      <Button
        label="لقد دفعت"
        onPress={() =>
          navigation.navigate("SubmitTransaction", {
            orderId: route.params.orderId,
          })
        }
        fullWidth
        size="lg"
      />
    </Screen>
  );
}
const styles = StyleSheet.create({
  qr: { alignItems: "center", gap: spacing.sm, marginVertical: spacing.xl },
  info: { direction: "ltr",gap: spacing.xs },
  steps: { gap: spacing.md, marginVertical: spacing.xl },
  step: {    
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "flex-start",
  },
  grow: { flex: 1 },
});
