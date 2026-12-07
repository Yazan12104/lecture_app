import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { RootStackScreenProps } from '@/navigation/types';
import {
  BottomSheet,
  Button,
  Card,
  ErrorState,
  Header,
  LoadingState,
  Screen,
  Text,
} from '@/shared/components';
import { useQuizProgressSummary } from '@/shared/store/quizStorage';
import type { ContentSection } from '@/shared/types';
import { colors, gutter, radii, spacing } from '@/shared/theme';
import { directionalIcon } from '@/shared/utils';

import type { SubjectContent } from '../api';
import { catalogCopy, contentProgressLabel } from '../copy';
import { halfTitle, yearTitle } from '../data/constants';
import { useSubject, useSubjectContent } from '../hooks';

type SectionVisual = {
  icon: 'document-text-outline' | 'reader-outline' | 'help-circle-outline' | 'albums-outline';
  color: string;
  background: string;
};

const sectionVisuals: Record<ContentSection, SectionVisual> = {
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
};

const sectionOrder: ContentSection[] = [
  'emergency_plans',
  'summaries',
  'past_exams',
  'question_bank',
];

type Notice = {
  title: string;
  body: string;
};

function sectionHint(
  section: ContentSection,
  content: SubjectContent,
  bankProgressLabel?: string
): string {
  switch (section) {
    case 'emergency_plans':
      return catalogCopy.detail.sectionHints.emergency_plans(
        content.emergency_plans.length,
        content.emergency_plans.filter((item) => item.is_locked).length
      );
    case 'summaries':
      return catalogCopy.detail.sectionHints.summaries(
        content.summaries.length,
        content.summaries.filter((item) => item.is_locked).length
      );
    case 'past_exams':
      return catalogCopy.detail.sectionHints.past_exams(
        content.past_exams.length,
        content.past_exams.filter((item) => item.is_locked).length
      );
    case 'question_bank':
      if (!content.question_bank) {
        return catalogCopy.detail.sectionHints.question_bank(false, false);
      }
      if (content.question_bank.is_locked) {
        return catalogCopy.detail.sectionHints.question_bank(true, true);
      }
      return (
        bankProgressLabel ??
        catalogCopy.detail.sectionHints.question_bank(true, false)
      );
  }
}

export function SubjectDetailScreen({
  navigation,
  route,
}: RootStackScreenProps<'SubjectDetail'>) {
  const { subjectId, title } = route.params;
  const [notice, setNotice] = useState<Notice | null>(null);

  const subjectQuery = useSubject(subjectId);
  const contentQuery = useSubjectContent(subjectId);
  const subject = subjectQuery.data;
  const content = contentQuery.data;

  const bankId = content?.question_bank?.id;
  const bankProgress = useQuizProgressSummary(bankId ? [bankId] : []);
  const bankProgressLabel = bankId
    ? contentProgressLabel(bankProgress[bankId])
    : undefined;

  const totalCount = content
    ? content.emergency_plans.length +
      content.summaries.length +
      content.past_exams.length +
      (content.question_bank ? 1 : 0)
    : 0;
  const availableCount = content
    ? content.emergency_plans.filter((item) => !item.is_locked).length +
      content.summaries.filter((item) => !item.is_locked).length +
      content.past_exams.filter((item) => !item.is_locked).length +
      (content.question_bank && !content.question_bank.is_locked ? 1 : 0)
    : 0;

  const openSection = (section: ContentSection) => {
    if (!content) return;

    if (section === 'question_bank') {
      const bank = content.question_bank;
      if (!bank) {
        setNotice({
          title: catalogCopy.detail.unavailableTitle,
          body: catalogCopy.detail.unavailableBody,
        });
        return;
      }
      if (bank.is_locked) {
        setNotice({
          title: catalogCopy.detail.lockedTitle,
          body: catalogCopy.detail.lockedBody,
        });
        return;
      }

      navigation.navigate('ContentViewer', {
        contentId: bank.id,
        type: 'question_bank',
        title: catalogCopy.detail.sections.question_bank,
      });
      return;
    }

    navigation.navigate('ContentList', {
      subjectId,
      section,
      title: catalogCopy.detail.sections[section],
      subjectTitle: subject?.name ?? title,
    });
  };

  return (
    <>
      <Screen scroll edges={['bottom']} contentStyle={styles.screen}>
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
          {subjectQuery.isPending ? (
            <LoadingState />
          ) : subjectQuery.isError ? (
            <ErrorState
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
                <LoadingState />
              ) : contentQuery.isError ? (
                <ErrorState
                  onRetry={() => {
                    void contentQuery.refetch();
                  }}
                />
              ) : content ? (
                <View style={styles.grid}>
                  {sectionOrder.map((section) => {
                    const visual = sectionVisuals[section];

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
                            {sectionHint(section, content, bankProgressLabel)}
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

      <BottomSheet
        visible={notice !== null}
        onClose={() => setNotice(null)}
        title={notice?.title}
      >
        <Text variant="body" color={colors.textMuted} style={styles.sheetText}>
          {notice?.body}
        </Text>
        <Button
          label={catalogCopy.contentList.closeAction}
          onPress={() => setNotice(null)}
          fullWidth
        />
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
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
  sheetText: {
    marginBottom: spacing.lg,
  },
});
