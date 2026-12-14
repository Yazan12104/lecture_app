import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { HomeStackScreenProps } from '@/navigation/types';
import {
  Avatar,
  Card,
  Header,
  IconChip,
  ProgressBar,
  Screen,
  SearchBar,
  SectionHeader,
  Text,
} from '@/shared/components';
import { NotificationBell } from '@/shared/notifications';
import { useIsVerified } from '@/shared/store/session';
import { banners, gutter, radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';
import { directionalIcon } from '@/shared/utils';
import { PendingTabScreen } from '@/shared/verification';

import { homeCopy } from '../copy';
import { continueReading, homeSubjects, pendingOrder } from '../data/mock';

// Home's header is a little taller than the other tabs' so the first banner
// has room to breathe above the search bar.
const HOME_HEADER_STRETCH = 1.04;

export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  const { colors, styles } = useThemedStyles(createStyles);
  const verified = useIsVerified();

  // Accounts waiting for admin approval get a skeleton with an explanation and
  // a refresh button instead of the real Home. Nothing below this line runs
  // (and no API is called) until the account is verified.
  if (!verified) return <PendingTabScreen variant="home" />;

  const root = navigation.getParent()?.getParent();

  return (
    <Screen scroll edges={['bottom']} contentStyle={styles.screen}>
      <Header
        banner={banners.home}
        stretch={HOME_HEADER_STRETCH}
        title={homeCopy.greeting}
        subtitle={homeCopy.subtitle}
        right={
          <View style={styles.headerActions}>
            <NotificationBell
              onPress={() => navigation.navigate('Notifications')}
            />
            <Avatar name={homeCopy.name} size={38} />
          </View>
        }
      >
        <SearchBar
          placeholder={homeCopy.searchPlaceholder}
          accessibilityLabel={homeCopy.searchA11y}
          onPress={() => root?.navigate('Search')}
        />
      </Header>

      <View style={styles.body}>
        <Card
          tone="primarySoft"
          onPress={() =>
            root?.navigate('OrderDetail', { orderId: pendingOrder.id })
          }
        >
          <View style={styles.orderRow}>
            <View style={styles.orderIcon}>
              <Ionicons
                name="time-outline"
                size={20}
                color={colors.primaryStrong}
              />
            </View>
            <View style={styles.grow}>
              <Text variant="bodyStrong">{homeCopy.order.title}</Text>
              <Text variant="caption">
                {pendingOrder.subject} · {homeCopy.order.body}
              </Text>
            </View>
            <Ionicons
              name={directionalIcon.forward}
              size={18}
              color={colors.primaryStrong}
            />
          </View>
        </Card>

        <SectionHeader title={homeCopy.continueTitle} />

        <Card
          onPress={() =>
            root?.navigate('ContentViewer', {
              contentId: continueReading.contentId,
              type: continueReading.type,
              title: continueReading.title,
            })
          }
        >
          <View style={styles.continueRow}>
            <IconChip icon="document-text-outline" tone="primary" />
            <View style={styles.grow}>
              <Text variant="bodyStrong">{continueReading.title}</Text>
              <Text variant="caption">{continueReading.subject}</Text>
              <ProgressBar
                value={continueReading.progress}
                height={5}
                style={styles.progress}
              />
            </View>
            <View style={styles.play}>
              <Ionicons name="play" size={16} color={colors.navyDeep} />
            </View>
          </View>
        </Card>

        <SectionHeader
          title={homeCopy.mySubjects}
          actionLabel={homeCopy.seeAll}
          onAction={() => root?.navigate('MySubjects')}
        />

        <View style={styles.grid}>
          {homeSubjects.map((subject) => (
            <Card
              key={subject.id}
              onPress={() =>
                root?.navigate('SubjectDetail', {
                  subjectId: subject.id,
                  title: subject.title,
                })
              }
              style={styles.subjectCell}
              contentStyle={styles.subjectCard}
            >
              <IconChip icon={subject.icon} tone="primary" size={38} />
              <Text
                variant="bodyStrong"
                numberOfLines={2}
                style={styles.subjectTitle}
              >
                {subject.title}
              </Text>
              <Text variant="caption">
                {subject.access === 'open'
                  ? homeCopy.openSubject
                  : homeCopy.partialSubject}
              </Text>
              <ProgressBar value={subject.progress} height={5} />
            </Card>
          ))}
        </View>

        <Card
          tone="navy"
          onPress={() => navigation.getParent()?.navigate('BrowseTab')}
          contentStyle={styles.browseCard}
        >
          <View style={styles.browseIcon}>
            <Ionicons
              name="library-outline"
              size={22}
              color={colors.textOnDark}
            />
          </View>
          <View style={styles.grow}>
            <Text variant="subtitle" color={colors.textOnDark}>
              {homeCopy.browseTitle}
            </Text>
            <Text variant="caption" color={colors.textOnDarkMuted}>
              {homeCopy.browseBody}
            </Text>
          </View>
          <View style={styles.browseArrow}>
            <Ionicons
              name={directionalIcon.forward}
              size={18}
              color={colors.textOnDark}
            />
          </View>
        </Card>
      </View>
    </Screen>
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
      gap: spacing.md,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    orderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    orderIcon: {
      width: 36,
      height: 36,
      borderRadius: radii.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surface,
    },
    grow: {
      flex: 1,
      gap: 2,
    },
    continueRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    progress: {
      marginTop: spacing.xs,
    },
    play: {
      width: 38,
      height: 38,
      borderRadius: radii.circle,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.md,
    },
    subjectCell: {
      flexBasis: '47%',
      flexGrow: 1,
    },
    subjectCard: {
      minHeight: 138,
      gap: spacing.sm,
    },
    subjectTitle: {
      minHeight: 48,
    },
    browseCard: {
      overflow: 'hidden',
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    browseIcon: {
      width: 42,
      height: 42,
      borderRadius: radii.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.onDarkSurface,
    },
    browseArrow: {
      width: 32,
      height: 32,
      borderRadius: radii.circle,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.onDarkSurface,
    },
  })
