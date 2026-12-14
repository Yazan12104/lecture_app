import { StyleSheet, View } from "react-native";

import type { OrdersStackScreenProps } from "@/navigation/types";
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  Header,
  LoadingState,
  OfflineNotice,
  Screen,
  Text,
} from "@/shared/components";
import { NotificationBell } from "@/shared/notifications";
import { banners, gutter, spacing } from "@/shared/theme";
import { apiErrorCopy } from "@/shared/utils";

import { purchaseCopy } from "../copy";
import { useMyPayments } from "../hooks";

export function OrdersScreen({ navigation }: OrdersStackScreenProps<"Orders">) {
  const query = useMyPayments();
  const payments = query.data ?? [];

  return (
    <Screen
      scroll
      edges={["bottom"]}
      contentStyle={styles.screen}
      refreshing={query.isRefetching}
      onRefresh={() => void query.refetch()}
    >
      <Header
        banner={banners.orders}
        title={purchaseCopy.orders.title}
        subtitle={purchaseCopy.orders.subtitle}
        right={
          <NotificationBell
            onPress={() => navigation.navigate("Notifications")}
          />
        }
      />

      <View style={styles.body}>
        {query.isPending ? (
          <LoadingState />
        ) : query.isError && query.data === undefined ? (
          <ErrorState
            {...apiErrorCopy(query.error)}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <>
            {query.isError ? <OfflineNotice /> : null}
            {payments.length === 0 ? (
              <EmptyState
                brand
                title={purchaseCopy.orders.emptyTitle}
                body={purchaseCopy.orders.emptyBody}
              />
            ) : (
              payments.map((payment) => (
                <Card
                  key={payment.id}
                  onPress={() =>
                    navigation
                      .getParent()
                      ?.getParent()
                      ?.navigate("OrderDetail", { paymentId: payment.id })
                  }
                >
                  <View style={styles.card}>
                    <Text variant="bodyStrong">
                      {payment.table_name === "packages"
                        ? "باقة تعليمية"
                        : "محتوى تعليمي"}
                    </Text>
                    <Badge
                      label={
                        payment.status === "pending"
                          ? "قيد المراجعة"
                          : payment.status === "verified"
                            ? "تمت_الموافقة"
                            : "مرفوض"
                      }
                      tone={
                        payment.status === "pending"
                          ? "warning"
                          : payment.status === "verified"
                            ? "success"
                            : "danger"
                      }
                    />
                    <Text variant="caption">{payment.created_at}</Text>
                  </View>
                </Card>
              ))
            )}
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingBottom: spacing.xl,
  },
  body: {
    padding: gutter,
    gap: spacing.md,
  },
  card: {
    gap: spacing.xs,
  },
});
