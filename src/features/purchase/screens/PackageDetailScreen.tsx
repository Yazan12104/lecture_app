import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import type { RootStackScreenProps } from '@/navigation/types';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Header,
  IconChip,
  OfflineNotice,
  PriceTag,
  Screen,
  SectionHeader,
  SkeletonCardList,
  StickyFooter,
  Text,
  type IconChipTone,
  type IoniconName,
} from '@/shared/components';
import { commonCopy } from '@/shared/copy';
import { gutter, spacing, useThemeColors } from '@/shared/theme';
import { apiErrorCopy, directionalIcon, formatNumber } from '@/shared/utils';

import type { PackageContentTable, PackageItem } from '../api';
import { purchaseCopy } from '../copy';
import { useMyPayments, usePackage, usePaymentConfig } from '../hooks';
import { getPackagePayment } from '../paymentStatus';

type ItemVisual = {
  icon: IoniconName;
  tone: IconChipTone;
  label: string;
};

const itemVisuals: Record<PackageContentTable, ItemVisual> = {
  summuries: {
    icon: 'reader-outline',
    tone: 'sky',
    label: purchaseCopy.packageDetail.types.summuries,
  },
  emergency_plan: {
    icon: 'document-text-outline',
    tone: 'danger',
    label: purchaseCopy.packageDetail.types.emergency_plan,
  },
  past_exams: {
    icon: 'help-circle-outline',
    tone: 'mint',
    label: purchaseCopy.packageDetail.types.past_exams,
  },
  questions_banks: {
    icon: 'albums-outline',
    tone: 'primary',
    label: purchaseCopy.packageDetail.types.questions_banks,
  },
};

const fallbackVisual: ItemVisual = {
  icon: 'cube-outline',
  tone: 'primary',
  label: purchaseCopy.packageDetail.types.other,
};

function getItemVisual(tableName: string): ItemVisual {
  return itemVisuals[tableName as PackageContentTable] ?? fallbackVisual;
}

export function PackageDetailScreen({
  navigation,
  route,
}: RootStackScreenProps<'PackageDetail'>) {
  const colors = useThemeColors();
  const { packageId, title } = route.params;
  const query = usePackage(packageId);
  const paymentsQuery = useMyPayments();
  const currency = usePaymentConfig().data?.currency ?? commonCopy.pricing.currency;
  const pkg = query.data;
  const payment = getPackagePayment(paymentsQuery.data, packageId);

  const sortedItems = useMemo<PackageItem[]>(
    () =>
      [...(pkg?.items ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    [pkg?.items]
  );

  const summary = useMemo(() => {
    const originalTotal = sortedItems.reduce(
      (sum, item) => sum + (Number(item.original_price) || 0),
      0
    );
    const unlockedCount = sortedItems.filter((item) => !item.is_locked).length;
    const typeCounts = new Map<string, number>();
    for (const item of sortedItems) {
      typeCounts.set(item.table_name, (typeCounts.get(item.table_name) ?? 0) + 1);
    }
    return { originalTotal, unlockedCount, typeCounts };
  }, [sortedItems]);

  const packagePrice = pkg?.price ?? 0;
  const savingsAmount =
    summary.originalTotal > packagePrice
      ? summary.originalTotal - packagePrice
      : 0;
  const savingsPercent =
    savingsAmount > 0 && summary.originalTotal > 0
      ? Math.round((savingsAmount / summary.originalTotal) * 100)
      : 0;

  const isInactive = pkg?.is_active === false;
  const allUnlocked =
    sortedItems.length > 0 && summary.unlockedCount === sortedItems.length;
  const canPurchase =
    Boolean(pkg) &&
    !isInactive &&
    !allUnlocked &&
    payment?.status !== 'pending' &&
    payment?.status !== 'verified';

  return (
    <View style={styles.root}>
      <Screen
        scroll
        edges={['bottom']}
        contentStyle={styles.screen}
        refreshing={query.isRefetching || paymentsQuery.isRefetching}
        onRefresh={() => {
          void query.refetch();
          void paymentsQuery.refetch();
        }}
      >
        <Header
          brand
          title={pkg?.title ?? title ?? purchaseCopy.packageDetail.fallbackTitle}
          subtitle={
            pkg ? purchaseCopy.packageDetail.itemCount(sortedItems.length) : undefined
          }
          onBack={() => navigation.goBack()}
        />

        <View style={styles.body}>
          {query.isError && pkg !== undefined ? <OfflineNotice /> : null}

          {query.isPending ? (
            <SkeletonCardList count={4} variant="row" />
          ) : query.isError && pkg === undefined ? (
            <ErrorState
              {...apiErrorCopy(query.error)}
              onRetry={() => {
                void query.refetch();
              }}
            />
          ) : pkg ? (
            <>
              <Card tone="primarySoft" contentStyle={styles.summaryCard}>
                {pkg.description ? (
                  <Text variant="body">{pkg.description}</Text>
                ) : null}

                <View style={styles.priceRow}>
                  <View style={styles.priceBlock}>
                    <Text variant="caption">
                      {purchaseCopy.packageDetail.packagePrice}
                    </Text>
                    <PriceTag amount={pkg.price} currency={currency} size="lg" />
                  </View>

                  {summary.originalTotal > 0 ? (
                    <View style={styles.priceBlock}>
                      <Text variant="caption">
                        {purchaseCopy.packageDetail.originalTotal}
                      </Text>
                      <Text variant="bodyStrong" color={colors.textMuted}>
                        {formatNumber(summary.originalTotal)} {currency}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.badges}>
                  {savingsAmount > 0 ? (
                    <Badge
                      label={purchaseCopy.packageDetail.savings(
                        `${formatNumber(savingsAmount)} ${currency}`,
                        savingsPercent
                      )}
                      tone="success"
                      icon="sparkles-outline"
                    />
                  ) : null}

                  {Array.from(summary.typeCounts.entries()).map(
                    ([tableName, count]) => {
                      const visual = getItemVisual(tableName);
                      return (
                        <Badge
                          key={tableName}
                          label={`${count} ${visual.label}`}
                          tone="neutral"
                          icon={visual.icon}
                        />
                      );
                    }
                  )}
                </View>
              </Card>

              {payment?.status === 'verified' ? (
                <Card tone="muted" contentStyle={styles.noticeRow}>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={18}
                    color={colors.successStrong}
                  />
                  <Text variant="caption" color={colors.successStrong} style={styles.grow}>
                    {purchaseCopy.packagePayment.verifiedBody}
                  </Text>
                </Card>
              ) : payment?.status === 'pending' ? (
                <Card tone="primarySoft" contentStyle={styles.statusCard}>
                  <View style={styles.noticeRow}>
                    <Ionicons
                      name="time-outline"
                      size={18}
                      color={colors.warningStrong}
                    />
                    <Text variant="caption" color={colors.warningStrong} style={styles.grow}>
                      {purchaseCopy.packagePayment.pendingBody}
                    </Text>
                  </View>
                  <Button
                    label={purchaseCopy.packagePayment.pendingViewOrder}
                    variant="secondary"
                    size="sm"
                    icon="receipt-outline"
                    onPress={() =>
                      navigation.navigate('OrderDetail', {
                        paymentId: payment.id,
                      })
                    }
                    fullWidth
                  />
                </Card>
              ) : isInactive ? (
                <Card tone="muted" contentStyle={styles.noticeRow}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={18}
                    color={colors.warningStrong}
                  />
                  <Text variant="caption" color={colors.warningStrong} style={styles.grow}>
                    {purchaseCopy.packageDetail.inactiveNotice}
                  </Text>
                </Card>
              ) : payment?.status === 'rejected' && !allUnlocked ? (
                <Card tone="muted" contentStyle={styles.noticeRow}>
                  <Ionicons
                    name="close-circle-outline"
                    size={18}
                    color={colors.dangerStrong}
                  />
                  <Text variant="caption" color={colors.dangerStrong} style={styles.grow}>
                    {purchaseCopy.packagePayment.rejectedBody}
                  </Text>
                </Card>
              ) : allUnlocked ? (
                <Card tone="muted" contentStyle={styles.noticeRow}>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={18}
                    color={colors.successStrong}
                  />
                  <Text variant="caption" color={colors.successStrong} style={styles.grow}>
                    {purchaseCopy.packageDetail.alreadyOwnedAll}
                  </Text>
                </Card>
              ) : null}

              <SectionHeader title={purchaseCopy.packageDetail.includedTitle} />

              {sortedItems.length === 0 ? (
                <EmptyState
                  brand
                  title={purchaseCopy.packageDetail.emptyItems}
                />
              ) : (
                <View style={styles.items}>
                  {sortedItems.map((item) => {
                    const visual = getItemVisual(item.table_name);
                    return (
                      <Card
                        key={item.id}
                        contentStyle={styles.itemRow}
                        onPress={
                          item.subject_id
                            ? () =>
                                navigation.navigate('SubjectDetail', {
                                  subjectId: item.subject_id!,
                                  title: item.subject_name ?? undefined,
                                })
                            : undefined
                        }
                      >
                        <IconChip
                          icon={visual.icon}
                          tone={visual.tone}
                          size={40}
                        />

                        <View style={styles.itemTexts}>
                          <Text variant="bodyStrong" numberOfLines={2}>
                            {item.title}
                          </Text>

                          {item.subject_name ? (
                            <Text variant="caption" numberOfLines={1}>
                              {item.subject_name}
                            </Text>
                          ) : null}

                          {item.description ? (
                            <Text variant="caption" numberOfLines={2}>
                              {item.description}
                            </Text>
                          ) : null}

                          <View style={styles.itemMeta}>
                            <Badge label={visual.label} tone="neutral" />
                            <Badge
                              label={
                                item.is_locked
                                  ? purchaseCopy.packageDetail.locked
                                  : purchaseCopy.packageDetail.unlocked
                              }
                              tone={item.is_locked ? 'warning' : 'success'}
                              icon={
                                item.is_locked
                                  ? 'lock-closed-outline'
                                  : 'checkmark-circle-outline'
                              }
                            />
                            {item.original_price !== null &&
                            item.original_price > 0 ? (
                              <Text variant="caption">
                                {formatNumber(item.original_price)} {currency}
                              </Text>
                            ) : null}
                          </View>
                        </View>

                        {item.subject_id ? (
                          <Ionicons
                            name={directionalIcon.forward}
                            size={18}
                            color={colors.textSubtle}
                          />
                        ) : null}
                      </Card>
                    );
                  })}
                </View>
              )}
            </>
          ) : null}
        </View>
      </Screen>

      {pkg ? (
        <StickyFooter style={styles.footer}>
          <View style={styles.footerRow}>
            <View style={styles.footerPrice}>
              <Text variant="caption">
                {purchaseCopy.packageDetail.packagePrice}
              </Text>
              <PriceTag amount={pkg.price} currency={currency} size="md" />
            </View>
            <Button
              label={
                payment?.status === 'pending'
                  ? purchaseCopy.packagePayment.pendingAction
                  : payment?.status === 'verified'
                    ? purchaseCopy.packagePayment.verifiedBadge
                    : purchaseCopy.packages.buyAction
              }
              icon={
                payment?.status === 'pending'
                  ? 'time-outline'
                  : payment?.status === 'verified'
                    ? 'checkmark-circle-outline'
                    : undefined
              }
              disabled={!canPurchase}
              onPress={() =>
                navigation.navigate('UnlockSubject', {
                  tableName: 'packages',
                  itemId: pkg.id,
                  title: pkg.title,
                  price: pkg.price,
                })
              }
              style={styles.footerButton}
            />
          </View>
        </StickyFooter>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  screen: {
    paddingBottom: 112,
  },
  body: {
    direction: 'ltr',
    padding: gutter,
    gap: spacing.md,
  },
  summaryCard: {
    gap: spacing.md,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  priceBlock: {
    gap: 2,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
  },
  noticeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusCard: {
    gap: spacing.sm,
  },
  grow: {
    flex: 1,
  },
  items: {
    gap: spacing.sm + 2,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  itemTexts: {
    flex: 1,
    gap: spacing.xs,
  },
  itemMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.xs + 2,
    marginTop: 2,
  },
  footer: {
    direction: 'ltr',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  footerPrice: {
    gap: 2,
  },
  footerButton: {
    flex: 1,
  },
});
