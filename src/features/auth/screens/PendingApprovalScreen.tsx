import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { Alert, AppState, StyleSheet, View } from 'react-native';

import { navigationRef } from '@/navigation/navigationRef';
import { signOut } from '@/shared/api';
import {
  Button,
  Card,
  IconChip,
  Screen,
  Text,
} from '@/shared/components';
import {
  clearSession,
  useSession,
} from '@/shared/store/session';
import { spacing, useThemeColors } from '@/shared/theme';

import { fetchCurrentUser } from '../api';
import { authCopy } from '../copy';

const POLL_INTERVAL_MS = 15_000;

/**
 * @deprecated No longer registered in the navigator. Unverified students now
 * sign in to the normal tabs, where each tab renders `PendingTabScreen`
 * (see `@/shared/verification`). Kept only until it is safe to delete.
 */
export function PendingApprovalScreen() {
  const colors = useThemeColors();
  const session = useSession();
  const notified = useRef(false);

  const { data, isFetching, refetch } = useQuery({
    queryKey: ['auth', 'me', session?.token],
    queryFn: fetchCurrentUser,
    retry: 1,
    refetchInterval: POLL_INTERVAL_MS,
    refetchOnReconnect: true,
  });

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refetch();
    });

    return () => subscription.remove();
  }, [refetch]);

  useEffect(() => {
    if (!data?.is_verified || notified.current) return;

    notified.current = true;
    Alert.alert(
      authCopy.pending.confirmedTitle,
      authCopy.pending.confirmedBody,
      [
        {
          text: authCopy.pending.confirmedAction,
          onPress: () => {
            void clearSession().then(() => {
              if (!navigationRef.isReady()) return;

              navigationRef.reset({
                index: 0,
                routes: [
                  { name: 'Auth', params: { screen: 'Login' } },
                ],
              });
            });
          },
        },
      ],
      { cancelable: false }
    );
  }, [data]);

  return (
    <Screen center padded>
      <Card style={styles.card}>
        <View style={styles.icon}>
          <IconChip icon="time-outline" tone="warning" size={64} />
        </View>

        <Text variant="title" align="center">
          {authCopy.pending.title}
        </Text>
        <Text variant="body" color={colors.textMuted} align="center">
          {authCopy.pending.body}
        </Text>
        <Text variant="caption" color={colors.textSubtle} align="center">
          {authCopy.pending.hint}
        </Text>

        <View style={styles.actions}>
          <Button
            label={
              isFetching ? authCopy.pending.checking : authCopy.pending.check
            }
            onPress={() => {
              void refetch();
            }}
            loading={isFetching}
            icon="refresh"
            fullWidth
          />
          <Button
            label={authCopy.pending.logout}
            onPress={() => {
              void signOut();
            }}
            variant="ghost"
            fullWidth
          />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 480,
    alignItems: 'center',
    gap: spacing.sm,
  },
  icon: {
    marginBottom: spacing.sm,
  },
  actions: {
    alignSelf: 'stretch',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
});
