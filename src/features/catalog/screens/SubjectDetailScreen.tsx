import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { RootStackScreenProps } from '@/navigation/types';
import {
  Card,
  ErrorState,
  Header,
  OfflineNotice,
  Screen,
  SkeletonCardList,
  Text,
} from '@/shared/components';
import type { ContentSection } from '@/shared/types';
import { gutter, radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';
import { apiErrorCopy, directionalIcon } from '@/shared/utils';

import type { SubjectContent } from '../api';
import { catalogCopy } from '../copy';
import { halfTitle, yearTitle } from '../data/constants';
import { useSubject, useSubjectContent } from '../hooks';

type SectionVisual = {
  icon: 'document-text-outline' | 'reader-outline' | 'help-circle-outline' | 'albums-outline';
  color: string;
  background: string;
};

const sectionVisuals = (
  colors: ThemeColors,
): Record<ContentSection, SectionVisual> => ({
  emergency_plans: {
    icon: 'document-text-outline',
    color: colors.dangerStrong,
    background: colors.dangerSoft,
  },
  summaries: {
    icon: 'reader-outline',
    color: colors.accentSky,
    background: colors.accentSkySoft,
  },
  past_exams: {
    icon: 'help-circle-outline',
    color: colors.accentMint,
    background: colors.accentMintSoft,
  },
  question_bank: {
    icon: 'albums-outline',
    color: colors.primaryStrong,
    background: colors.primarySoft,
  },
});

const sectionOrder: ContentSection[] = [
  'emergency_plans',
  'summaries',
  'past_exams',
  'question_bank',
];

/** Locked for this student: locked for everyone and not bought. */
const isLockedForStudent = (item: { is_locked: boolean; can_access?: boolean }) =>
  item.is_locked && item.can_access !== true;

function sectionHint(
  section: ContentSection,
  content: SubjectContent
): string {
  switch (section) {
    case 'emergency_plans':
      return catalogCopy.detail.sectionHints.emergency_plans(
        content.emergency_plans.length,
        content.emergency_plans.filter(isLockedForStudent).length
      );
    case 'summaries':
      return catalogCopy.detail.sectionHints.summaries(
        content.summaries.length,
        content.summaries.filter(isLockedForStudent).length
      );
    case 'past_exams':
      return catalogCopy.detail.sectionHints.past_exams(
        content.past_exams.length,
        content.past_exams.filter(isLockedForStudent).length
      );
    case 'question_bank':
      return catalogCopy.detail.sectionHints.question_bank(
        content.question_banks.length,
        content.question_banks.filter(isLockedForStudent).length
      );
  }
}

export function SubjectDetailScreen({
  navigation,
  route,
}: RootStackScreenProps<'SubjectDetail'>) {
  const { colors, styles } = useThemedStyles(createStyles);
  const { subjectId, title } = route.params;

  const subjectQuery = useSubject(subjectId);
  const contentQuery = useSubjectContent(subjectId);
  const subject = subjectQuery.data;
  const content = contentQuery.data;

  const totalCount = content
    ? content.emergency_plans.length +
      content.summaries.length +
      content.past_exams.length +
      content.question_banks.length
    : 0;
  const availableCount = content
    ? content.emergency_plans.filter((item) => !item.is_locked || item.can_access === true).length +
      content.summaries.filter((item) => !item.is_locked || item.can_access === true).length +
      content.past_exams.filter((item) => !item.is_locked || item.can_access === true).length +
      content.question_banks.filter((item) => !item.is_locked || item.can_access === true).length
    : 0;

  const openSection = (section: ContentSection) => {
    navigation.navigate('ContentList', {
      subjectId,
      section,
      title: catalogCopy.detail.sections[section],
      subjectTitle: subject?.name ?? title,
    });
  };

  return (
    <Screen
      scroll
      edges={['bottom']}
      contentStyle={styles.screen}
      refreshing={subjectQuery.isRefetching || contentQuery.isRefetching}
      onRefresh={() => {
        void subjectQuery.refetch();
        void contentQuery.refetch();
      }}
    >
      <Header
        brand
        title={subject?.name ?? title ?? catalogCopy.contentList.fallbackTitle}
        subtitle={
          subject
            ? `${yearTitle(subject.year)} · ${halfTitle(subject.half)}`
            : undefined
        }
        onBack={() => navigation.goBack()}
      />

      <View style={styles.body}>
        {(subjectQuery.isError && subject !== undefined) ||
        (contentQuery.isError && content !== undefined) ? (
          <OfflineNotice />
        ) : null}
        {subjectQuery.isPending ? (
          <SkeletonCardList />
        ) : subjectQuery.isError && subject === undefined ? (
          <ErrorState
            {...apiErrorCopy(subjectQuery.error)}
            onRetry={() => {
              void subjectQuery.refetch();
            }}
          />
        ) : (
          <>
            <Card tone="primarySoft">
              <View style={styles.summaryRow}>
                <View style={styles.summaryIcon}>
                  <Ionicons
                    name="library-outline"
                    size={22}
                    color={colors.primaryStrong}
                  />
                </View>
                <View style={styles.grow}>
                  <Text variant="bodyStrong">
                    {catalogCopy.detail.summaryTitle}
                  </Text>
                  <Text variant="caption">
                    {content
                      ? totalCount === 0
                        ? catalogCopy.detail.summaryEmpty
                        : catalogCopy.detail.summaryAvailable(
                            availableCount,
                            totalCount
                          )
                      : catalogCopy.detail.summaryBody}
                  </Text>
                </View>
              </View>
            </Card>

            {contentQuery.isPending ? (
              <SkeletonCardList />
            ) : contentQuery.isError && content === undefined ? (
              <ErrorState
                {...apiErrorCopy(contentQuery.error)}
                onRetry={() => {
                  void contentQuery.refetch();
                }}
              />
            ) : content ? (
              <View style={styles.grid}>
                {sectionOrder.map((section) => {
                  const visual = sectionVisuals(colors)[section];

                  return (
                    <Card
                      key={section}
                      onPress={() => openSection(section)}
                      style={styles.sectionCell}
                      contentStyle={styles.sectionCard}
                    >
                      <View style={styles.sectionTop}>
                        <View
                          style={[
                            styles.sectionIcon,
                            { backgroundColor: visual.background },
                          ]}
                        >
                          <Ionicons
                            name={visual.icon}
                            size={22}
                            color={visual.color}
                          />
                        </View>
                        <Ionicons
                          name={directionalIcon.forward}
                          size={16}
                          color={colors.textSubtle}
                        />
                      </View>
                      <View style={styles.sectionTexts}>
                        <Text variant="bodyStrong" numberOfLines={1}>
                          {catalogCopy.detail.sections[section]}
                        </Text>
                        <Text variant="caption" numberOfLines={1}>
                          {sectionHint(section, content)}
                        </Text>
                      </View>
                    </Card>
                  );
                })}
              </View>
            ) : null}
          </>
        )}
      </View>
    </Screen>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    screen: {
      paddingBottom: spacing.xxxl,
    },
    body: {
      padding: gutter,
      gap: spacing.lg,
    },
    summaryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    summaryIcon: {
      width: 44,
      height: 44,
      borderRadius: radii.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surface,
    },
    grow: {
      flex: 1,
      gap: spacing.xxs,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.md,
    },
    sectionCell: {
      width: '48%',
    },
    sectionCard: {
      minHeight: 132,
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    sectionIcon: {
      width: 42,
      height: 42,
      borderRadius: radii.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sectionTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    sectionTexts: {
      gap: spacing.xxs,
    },
  })
