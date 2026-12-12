import { StyleSheet, View } from 'react-native';

import type { PackagesTabScreenProps } from '@/navigation/types';
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Header,
  IconChip,
  OfflineNotice,
  PriceTag,
  Screen,
  SkeletonCardList,
  Text,
} from '@/shared/components';
import { NotificationBell } from '@/shared/notifications';
import { banners, colors, gutter, spacing } from '@/shared/theme';
import { apiErrorCopy } from '@/shared/utils';

import { purchaseCopy } from '../copy';
import { usePackages, usePaymentConfig } from '../hooks';

export function PackagesScreen({ navigation }: PackagesTabScreenProps) {
  const query = usePackages();
  const currency = usePaymentConfig().data?.currency;

  return (
    <Screen
      scroll
      edges={['bottom']}
      contentStyle={styles.screen}
      refreshing={query.isRefetching}
      onRefresh={() => void query.refetch()}
    >
      <Header
        banner={banners.packages}
        title={purchaseCopy.packages.title}
        subtitle={purchaseCopy.packages.subtitle}
        right={
          <NotificationBell
            onPress={() => navigation.navigate('Notifications')}
          />
        }
      />

      <View style={styles.body}>
        {query.isError && query.data !== undefined ? <OfflineNotice /> : null}
        {query.isPending ? (
          <SkeletonCardList count={3} variant="package" />
        ) : query.isError && query.data === undefined ? (
          <ErrorState
            {...apiErrorCopy(query.error)}
            onRetry={() => void query.refetch()}
          />
        ) : (
          query.data?.map((pkg) => (
            <Card
              key={pkg.id}
              contentStyle={styles.card}
              onPress={() =>
                navigation.navigate('PackageDetail', {
                  packageId: pkg.id,
                  title: pkg.title,
                })
              }
            >
              <View style={styles.cardHeader}>
                <IconChip icon="pricetags-outline" tone="primary" size={40} />
                <View style={styles.cardTitles}>
                  <Text variant="subtitle" numberOfLines={2}>
                    {pkg.title}
                  </Text>
                  <Badge
                    label={`${pkg.items_count ?? 0} محتوى`}
                    tone="primary"
                    icon="layers-outline"
                  />
                </View>
                <PriceTag amount={pkg.price} currency={currency} size="md" />
              </View>
              {pkg.description ? (
                <Text variant="body" color={colors.textMuted}>
                  {pkg.description}
                </Text>
              ) : null}
              <Button
                label="شراء الباقة"
                onPress={() =>
                  navigation.navigate('UnlockSubject', {
                    tableName: 'packages',
                    itemId: pkg.id,
                    title: pkg.title,
                    price: pkg.price,
                  })
                }
                fullWidth
              />
            </Card>
          ))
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
    gap: spacing.sm + 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  cardTitles: {
    flex: 1,
    gap: spacing.xs,
  },
});
