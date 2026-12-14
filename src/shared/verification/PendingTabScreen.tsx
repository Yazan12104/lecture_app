import { StyleSheet, View } from 'react-native';

import {
  Button,
  Card,
  Header,
  IconChip,
  LoadingState,
  Screen,
  SectionHeader,
  Skeleton,
  SkeletonCardList,
  Text,
} from '@/shared/components';
import { tabTitles } from '@/shared/copy';
import { useSession } from '@/shared/store/session';
import { banners, gutter, radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';

import { useVerificationCheck } from './checkVerification';
import { verificationCopy, type PendingVariant } from './copy';

type PendingTabScreenProps = {
  variant: PendingVariant;
};

/**
 * What a tab shows while the student's account waits for admin approval.
 *
 * It makes no content API calls: it explains what the tab will hold, previews
 * the layout with skeletons, and offers a refresh that asks `/me` whether the
 * account has been approved. On approval it shows a spinner, then the real
 * tab takes its place.
 */
export function PendingTabScreen({ variant }: PendingTabScreenProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  const session = useSession();
  const { status, error, check } = useVerificationCheck();
  const explainer = verificationCopy.explainers[variant];

  const isHome = variant === 'home';
  const firstName = session?.user.first_name?.trim();
  const title =
    isHome && firstName
      ? verificationCopy.greeting(firstName)
      : tabTitles[variant];
  const subtitle = isHome
    ? verificationCopy.homeSubtitle
    : verificationCopy.tabSubtitle;

  return (
    <Screen
      scroll
      edges={['bottom']}
      contentStyle={styles.screen}
      refreshing={status === 'checking'}
      onRefresh={
        status === 'idle'
          ? () => {
              void check();
            }
          : undefined
      }
    >
      <Header
        banner={banners[variant]}
        stretch={isHome ? 1.04 : 1}
        title={title}
        subtitle={subtitle}
      />

      <View style={styles.body}>
        {status === 'activating' ? (
          <LoadingState label={verificationCopy.activating} />
        ) : (
          <>
            <Card style={styles.pendingCard}>
              <IconChip icon="time-outline" tone="warning" size={64} />
              <Text variant="title" align="center">
                {verificationCopy.title}
              </Text>
              <Text variant="body" color={colors.textMuted} align="center">
                {verificationCopy.body}
              </Text>
              <Text variant="caption" color={colors.textSubtle} align="center">
                {verificationCopy.hint}
              </Text>

              {error ? (
                <Text
                  variant="caption"
                  color={colors.dangerStrong}
                  align="center"
                  accessibilityLiveRegion="polite"
                >
                  {error}
                </Text>
              ) : null}

              <Button
                label={
                  status === 'checking'
                    ? verificationCopy.refreshing
                    : verificationCopy.refresh
                }
                onPress={() => {
                  void check();
                }}
                loading={status === 'checking'}
                icon="refresh"
                fullWidth
                style={styles.refresh}
              />
            </Card>

            <View style={styles.explainer}>
              <SectionHeader title={explainer.title} />
              <Card padded={false}>
                {explainer.items.map((item, index) => (
                  <View
                    key={item.text}
                    style={[
                      styles.explainerRow,
                      index > 0 && styles.explainerDivider,
                    ]}
                  >
                    <IconChip icon={item.icon} tone="primary" size={36} />
                    <Text variant="body" style={styles.grow}>
                      {item.text}
                    </Text>
                  </View>
                ))}
              </Card>
            </View>

            <View
              style={styles.preview}
              pointerEvents="none"
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              {isHome ? <HomeSkeleton /> : <SkeletonCardList count={3} />}
            </View>
          </>
        )}
      </View>
    </Screen>
  );
}

/** Mirrors the real Home layout: a "continue" card and a subjects grid. */
function HomeSkeleton() {
  const { styles } = useThemedStyles(createStyles);
  return (
    <View style={styles.homeSkeleton}>
      <Card>
        <View style={styles.skeletonRow}>
          <Skeleton width={40} height={40} radius={13} />
          <View style={styles.grow}>
            <Skeleton width="65%" height={15} />
            <Skeleton width="40%" height={12} style={styles.gapTop} />
            <Skeleton width="100%" height={5} style={styles.gapTop} />
          </View>
        </View>
      </Card>

      <View style={styles.grid}>
        {[0, 1].map((key) => (
          <Card key={key} style={styles.gridCell}>
            <View style={styles.gridCard}>
              <Skeleton width={38} height={38} radius={12} />
              <Skeleton width="80%" height={15} />
              <Skeleton width="50%" height={12} />
              <Skeleton width="100%" height={5} />
            </View>
          </Card>
        ))}
      </View>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    screen: {
      paddingBottom: spacing.xl,
    },
    body: {
      direction: 'ltr',
      padding: gutter,
      gap: spacing.lg,
    },
    pendingCard: {
      alignItems: 'center',
      gap: spacing.sm,
    },
    refresh: {
      marginTop: spacing.md,
    },
    explainer: {
      gap: spacing.sm,
    },
    explainerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.md,
    },
    explainerDivider: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    grow: {
      flex: 1,
    },
    preview: {
      opacity: 0.6,
    },
    homeSkeleton: {
      gap: spacing.md,
    },
    skeletonRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    gapTop: {
      marginTop: spacing.xs + 2,
    },
    grid: {
      flexDirection: 'row',
      gap: spacing.md,
    },
    gridCell: {
      flex: 1,
      borderRadius: radii.lg,
    },
    gridCard: {
      gap: spacing.sm,
    },
  })
