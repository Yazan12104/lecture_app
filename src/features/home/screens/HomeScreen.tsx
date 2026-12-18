import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { HomeStackScreenProps } from '@/navigation/types';
import {
  Avatar,
  Card,
  EmptyState,
  Header,
  IconChip,
  ProgressBar,
  Screen,
  SearchBar,
  SectionHeader,
  Text,
} from '@/shared/components';
import { NotificationBell } from '@/shared/notifications';
import { useCachedMySubjects } from '@/shared/hooks';
import { useLatestReadingProgress } from '@/shared/store/readingProgress';
import { useIsVerified, useSession } from '@/shared/store/session';
import { banners, gutter, radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';
import { PendingTabScreen } from '@/shared/verification';

import { homeCopy } from '../copy';

// Home's header is a little taller than the other tabs' so the first banner
// has room to breathe above the search bar.
const HOME_HEADER_STRETCH = 1.04;

export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  const { colors, styles } = useThemedStyles(createStyles);
  const verified = useIsVerified();
  const session = useSession();
  const { subjects, ready: subjectsReady } = useCachedMySubjects();
  const { entry: continueEntry } = useLatestReadingProgress();

  // Accounts waiting for admin approval get a skeleton with an explanation and
  // a refresh button instead of the real Home. Nothing below this line runs
  // (and no API is called) until the account is verified.
  if (!verified) return <PendingTabScreen variant="home" />;

  const root = navigation.getParent()?.getParent();
  const displayName = [session?.user.first_name, session?.user.last_name]
    .filter(Boolean)
    .join(' ');

  return (
    <Screen scroll edges={['bottom']} contentStyle={styles.screen}>
      <Header
        banner={banners.home}
        stretch={HOME_HEADER_STRETCH}
        title={homeCopy.greeting(displayName)}
        subtitle={homeCopy.subtitle}
        right={
          <View style={styles.headerActions}>
            <NotificationBell
              onPress={() => navigation.navigate('Notifications')}
            />
            <Avatar name={displayName || undefined} size={38} />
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
        {continueEntry ? (
          <>
            <SectionHeader title={homeCopy.continueTitle} />

            <Card
              onPress={() =>
                root?.navigate('ContentViewer', {
                  contentId: continueEntry.contentId,
                  type: continueEntry.type,
                  title: continueEntry.title,
                  subjectName: continueEntry.subjectName,
                })
              }
            >
              <View style={styles.continueRow}>
                <IconChip icon="document-text-outline" tone="primary" />
                <View style={styles.grow}>
                  <Text variant="bodyStrong" numberOfLines={2}>
                    {continueEntry.title}
                  </Text>
                  {continueEntry.subjectName ? (
                    <Text variant="caption">
                      {continueEntry.subjectName}
                    </Text>
                  ) : null}
                  <ProgressBar
                    value={continueEntry.ratio}
                    height={5}
                    style={styles.progress}
                  />
                  <Text variant="caption" color={colors.primaryStrong}>
                    {homeCopy.continueProgress(
                      Math.round(continueEntry.ratio * 100)
                    )}
                  </Text>
                </View>
                <View style={styles.play}>
                  <Ionicons name="play" size={16} color={colors.navyDeep} />
                </View>
              </View>
            </Card>
          </>
        ) : null}

        <SectionHeader
          title={homeCopy.mySubjects}
          actionLabel={homeCopy.seeAll}
          onAction={() => root?.navigate('MySubjects')}
        />

        {subjectsReady && subjects.length === 0 ? (
          <EmptyState
            icon="library-outline"
            title={homeCopy.emptySubjectsTitle}
            body={homeCopy.emptySubjectsBody}
            style={styles.empty}
          />
        ) : (
          <View style={styles.grid}>
            {subjects.map((subject) => (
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
                <IconChip
                  icon="book-outline"
                  tone={subject.access === 'open' ? 'primary' : 'warning'}
                  size={38}
                />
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
              </Card>
            ))}
          </View>
        )}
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
    empty: {
      marginTop: spacing.xl,
    },
  });
