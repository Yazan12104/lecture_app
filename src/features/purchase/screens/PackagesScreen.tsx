import { StyleSheet, View } from 'react-native';

import type { PackagesTabScreenProps } from '@/navigation/types';
import {
  Button,
  Card,
  ErrorState,
  Header,
  LoadingState,
  OfflineNotice,
  PriceTag,
  Screen,
  Text,
} from '@/shared/components';
import { gutter, spacing } from '@/shared/theme';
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
        brand
        title={purchaseCopy.packages.title}
        subtitle={purchaseCopy.packages.subtitle}
      />

      <View style={styles.body}>
        {query.isError && query.data !== undefined ? <OfflineNotice /> : null}
        {query.isPending ? (
          <LoadingState />
        ) : query.isError && query.data === undefined ? (
          <ErrorState
            {...apiErrorCopy(query.error)}
            onRetry={() => void query.refetch()}
          />
        ) : (
          query.data?.map((pkg) => (
            <Card key={pkg.id} style={{ gap: spacing.sm }}>
              <Text variant="subtitle">{pkg.title}</Text>
              {pkg.description ? (
                <Text variant="body">{pkg.description}</Text>
              ) : null}
              <Text variant="caption">{pkg.items_count ?? 0} محتوى</Text>
              <PriceTag amount={pkg.price} currency={currency} />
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
});
