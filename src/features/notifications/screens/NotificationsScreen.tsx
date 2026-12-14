import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useMemo, useState } from 'react';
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
  LoadingState,
  OfflineNotice,
  Screen,
  Text,
} from '@/shared/components';
import {
  markSeen,
  newestNotificationMark,
  notificationsCopy,
  NOTIFICATIONS_PAGE_SIZE,
  useNotificationsFeed,
  useSeenState,
  type AppNotification,
} from '@/shared/notifications';
import { useSession } from '@/shared/store/session';
import { gutter, spacing, useThemeColors } from '@/shared/theme';
import { apiErrorCopy, directionalIcon, formatRelativeTime } from '@/shared/utils';

export function NotificationsScreen({
  navigation,
}: RootStackScreenProps<'Notifications'>) {
  const session = useSession();
  const userId = session?.user.id ?? null;

  const [limit, setLimit] = useState(NOTIFICATIONS_PAGE_SIZE);
  const focused = useIsFocused();
  // Poll only while the feed is on screen; a screen hidden under another push
  // must not keep hitting the API.
  const query = useNotificationsFeed(limit, { poll: focused });
  const { ready } = useSeenState(userId);

  const items = useMemo(() => query.data?.items ?? [], [query.data]);
  const total = query.data?.pagination.total ?? 0;

  const newest = useMemo(() => newestNotificationMark(items), [items]);
  const newestAt = newest?.createdAt;
  const newestId = newest?.id;

  // Opening the screen (or receiving a new item while it is open) clears the badge.
  useEffect(() => {
    if (!focused || !userId || !ready || !newestAt || !newestId) return;

    void markSeen(userId, { createdAt: newestAt, id: newestId });
  }, [focused, userId, ready, newestAt, newestId]);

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
        title={notificationsCopy.title}
        subtitle={notificationsCopy.subtitle}
        onBack={() => navigation.goBack()}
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

            {items.length === 0 ? (
              <EmptyState
                icon="notifications-off-outline"
                title={notificationsCopy.emptyTitle}
                body={notificationsCopy.emptyBody}
              />
            ) : (
              items.map((item) => (
                <NotificationRow
                  key={item.id}
                  notification={item}
                  onOpenPackage={() => {
                    if (!item.package_id) return;

                    navigation.navigate('PackageDetail', {
                      packageId: item.package_id,
                      title: item.package_title ?? undefined,
                    });
                  }}
                />
              ))
            )}

            {total > items.length && limit < 100 ? (
              <Button
                label={notificationsCopy.loadMore}
                variant="secondary"
                size="sm"
                onPress={() =>
                  setLimit((current) =>
                    Math.min(
                      current + NOTIFICATIONS_PAGE_SIZE,
                      100
                    )
                  )
                }
              />
            ) : null}
          </>
        )}
      </View>
    </Screen>
  );
}

type NotificationRowProps = {
  notification: AppNotification;
  onOpenPackage: () => void;
};

function NotificationRow({
  notification,
  onOpenPackage,
}: NotificationRowProps) {
  const colors = useThemeColors();
  const isOffer = notification.type === 'package_offer';
  const canOpen = isOffer && Boolean(notification.package_id);

  return (
    <Card
      tone={isOffer ? 'primarySoft' : 'surface'}
      onPress={canOpen ? onOpenPackage : undefined}
      accessibilityLabel={
        canOpen
          ? `${notification.title} — ${notificationsCopy.viewPackage}`
          : undefined
      }
    >
      <View style={styles.row}>
        <IconChip
          icon={isOffer ? 'pricetags-outline' : 'megaphone-outline'}
          tone={isOffer ? 'primary' : 'sky'}
          size={38}
        />

        <View style={styles.texts}>
          <View style={styles.titleRow}>
            <Text variant="bodyStrong" style={styles.title}>
              {notification.title}
            </Text>
            <Text variant="caption" color={colors.textSubtle}>
              {formatRelativeTime(notification.created_at)}
            </Text>
          </View>

          <Text variant="body" color={colors.textMuted}>
            {notification.message}
          </Text>

          <View style={styles.footer}>
            <Badge
              label={
                isOffer
                  ? notificationsCopy.types.package_offer
                  : notificationsCopy.types.general
              }
              tone={isOffer ? 'primary' : 'neutral'}
              icon={isOffer ? 'pricetags-outline' : 'megaphone-outline'}
            />

            {canOpen ? (
              <View style={styles.link}>
                <Text variant="label" color={colors.primaryStrong}>
                  {notificationsCopy.viewPackage}
                </Text>
                <Ionicons
                  name={directionalIcon.forward}
                  size={16}
                  color={colors.primaryStrong}
                />
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingBottom: spacing.xxl,
  },
  body: {
    padding: gutter,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  texts: {
    flex: 1,
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
