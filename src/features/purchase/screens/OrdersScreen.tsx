import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { OrdersStackScreenProps } from '@/navigation/types';
import {
  Badge,
  Card,
  Chip,
  EmptyState,
  Header,
  IconChip,
  PriceTag,
  Screen,
  Text,
} from '@/shared/components';
import { colors, gutter, spacing } from '@/shared/theme';
import { directionalIcon } from '@/shared/utils';

import { purchaseCopy } from '../copy';
import { orders, type OrderFilter } from '../data/mock';

const filterOrder: Record<OrderFilter, (status: string) => boolean> = {
  all: () => true,
  pending: (status) => status === 'pending_review',
  approved: (status) => status === 'approved',
  rejected: (status) => status === 'rejected',
};

const statusVisuals = {
  pending_review: {
    tone: 'warning' as const,
    icon: 'time-outline' as const,
  },
  approved: {
    tone: 'success' as const,
    icon: 'checkmark-circle-outline' as const,
  },
  rejected: {
    tone: 'danger' as const,
    icon: 'close-circle-outline' as const,
  },
};

const filters: OrderFilter[] = ['all', 'pending', 'approved', 'rejected'];

export function OrdersScreen({ navigation }: OrdersStackScreenProps<'Orders'>) {
  const [active, setActive] = useState<OrderFilter>('all');
  const items = orders.filter((order) => filterOrder[active](order.status));

  return (
    <Screen scroll edges={['bottom']} contentStyle={styles.screen}>
      <Header
        brand
        title={purchaseCopy.orders.title}
        subtitle={purchaseCopy.orders.subtitle}
      />

      <View style={styles.body}>
        <View style={styles.chips}>
          {filters.map((filter) => (
            <Chip
              key={filter}
              label={purchaseCopy.orders.filters[filter]}
              selected={active === filter}
              onPress={() => setActive(filter)}
            />
          ))}
        </View>

        {items.length === 0 ? (
          <EmptyState
            brand
            title={purchaseCopy.orders.emptyTitle}
            body={purchaseCopy.orders.emptyBody}
            actionLabel={purchaseCopy.orders.emptyAction}
            onAction={() => navigation.getParent()?.navigate('BrowseTab')}
            style={styles.empty}
          />
        ) : (
          <>
            <Text variant="label" color={colors.textMuted}>
              {purchaseCopy.orders.resultCount(items.length)}
            </Text>

            <View style={styles.list}>
              {items.map((order) => {
                const visual = statusVisuals[order.status];

                return (
                  <Card
                    key={order.id}
                    onPress={() =>
                      navigation
                        .getParent()
                        ?.getParent()
                        ?.navigate('OrderDetail', { orderId: order.id })
                    }
                  >
                    <View style={styles.head}>
                      <IconChip
                        icon={visual.icon}
                        tone={visual.tone}
                        size={44}
                      />
                      <View style={styles.grow}>
                        <Text variant="bodyStrong" numberOfLines={1}>
                          {order.subject}
                        </Text>
                        <Text variant="caption">{order.code}</Text>
                      </View>
                      <Badge
                        label={purchaseCopy.orders.status[order.status]}
                        tone={visual.tone}
                        style={styles.badge}
                      />
                    </View>

                    <View style={styles.footer}>
                      <Text variant="caption">{order.date}</Text>
                      <View style={styles.footerEnd}>
                        <PriceTag
                          amount={order.amount}
                          currency={order.currency}
                          size="sm"
                        />
                        <Ionicons
                          name={directionalIcon.forward}
                          size={16}
                          color={colors.textSubtle}
                        />
                      </View>
                    </View>
                  </Card>
                );
              })}
            </View>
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
    direction: 'ltr',
    padding: gutter,
    gap: spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  list: {
    gap: spacing.md,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  grow: {
    flex: 1,
    gap: spacing.xxs,
  },
  badge: {
    alignSelf: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  footerEnd: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  empty: {
    marginTop: spacing.xxxl,
  },
});
