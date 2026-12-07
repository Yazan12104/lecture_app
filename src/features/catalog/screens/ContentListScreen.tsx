import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { RootStackScreenProps } from '@/navigation/types';
import {
  Badge,
  BottomSheet,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Header,
  LoadingState,
  Screen,
  Text,
} from '@/shared/components';
import { useQuizProgressSummary } from '@/shared/store/quizStorage';
import type { ContentSection, ContentType } from '@/shared/types';
import { colors, gutter, radii, spacing } from '@/shared/theme';
import { directionalIcon } from '@/shared/utils';

import { catalogCopy, contentProgressLabel } from '../copy';
import { useSectionContent, useSubject } from '../hooks';

const contentTypes: Record<ContentSection, ContentType> = {
  emergency_plans: 'emergency_plan',
  summaries: 'summary',
  past_exams: 'past_exam',
  question_bank: 'question_bank',
};

export function ContentListScreen({
  navigation,
  route,
}: RootStackScreenProps<'ContentList'>) {
  const { subjectId, section } = route.params;
  const [lockedTitle, setLockedTitle] = useState<string | null>(null);

  const subjectQuery = useSubject(subjectId);
  const contentQuery = useSectionContent(subjectId, section);

  const items = contentQuery.data ?? [];
  const progressSummary = useQuizProgressSummary(items.map((item) => item.id));

  const open = (item: (typeof items)[number]) => {
    const itemTitle =
      item.title ??
      catalogCopy.detail.sections.question_bank;

    if (item.locked) {
      setLockedTitle(itemTitle);
      return;
    }

    navigation.navigate('ContentViewer', {
      contentId: item.id,
      type: contentTypes[section],
      title: itemTitle,
    });
  };

  return (
    <>
      <Screen scroll edges={['bottom']} contentStyle={styles.screen}>
        <Header
          brand
          title={route.params.title ?? catalogCopy.contentList.fallbackTitle}
          subtitle={
            subjectQuery.data?.name ?? route.params.subjectTitle ?? undefined
          }
          onBack={() => navigation.goBack()}
        />

        <View style={styles.body}>
          {contentQuery.isPending ? (
            <LoadingState />
          ) : contentQuery.isError ? (
            <ErrorState
              onRetry={() => {
                void contentQuery.refetch();
              }}
            />
          ) : items.length === 0 ? (
            <EmptyState
              brand
              title={catalogCopy.contentList.emptyTitle}
              body={catalogCopy.contentList.emptyBody}
              style={styles.empty}
            />
          ) : (
            items.map((item, index) => {
              const itemTitle =
                item.title ?? catalogCopy.detail.sections.question_bank;
              const progressLabel = item.locked
                ? undefined
                : contentProgressLabel(progressSummary[item.id]);

              return (
                <Card key={item.id} onPress={() => open(item)}>
                  <View style={styles.row}>
                    <View
                      style={[
                        styles.number,
                        item.locked && styles.numberLocked,
                      ]}
                    >
                      <Text
                        variant="bodyStrong"
                        color={colors.primaryStrong}
                      >
                        {index + 1}
                      </Text>
                    </View>

                    <View style={styles.texts}>
                      <Text variant="bodyStrong" numberOfLines={2}>
                        {itemTitle}
                      </Text>
                      <Text variant="caption">
                        {catalogCopy.detail.sections[section]}
                      </Text>
                      {progressLabel ? (
                        <Text
                          variant="caption"
                          color={colors.primaryStrong}
                        >
                          {progressLabel}
                        </Text>
                      ) : null}
                    </View>

                    {item.locked ? (
                      <Badge
                        label={catalogCopy.contentList.lockedBadge}
                        tone="warning"
                        icon="lock-closed"
                        style={styles.badge}
                      />
                    ) : (
                      <Ionicons
                        name={directionalIcon.forward}
                        size={18}
                        color={colors.textSubtle}
                      />
                    )}
                  </View>
                </Card>
              );
            })
          )}
        </View>
      </Screen>

      <BottomSheet
        visible={lockedTitle !== null}
        onClose={() => setLockedTitle(null)}
        title={catalogCopy.contentList.sheetTitle}
      >
        {lockedTitle ? (
          <Text variant="bodyStrong" style={styles.sheetItem}>
            {lockedTitle}
          </Text>
        ) : null}
        <Text variant="body" color={colors.textMuted} style={styles.sheetText}>
          {catalogCopy.contentList.sheetBody}
        </Text>
        <Button
          label={catalogCopy.contentList.closeAction}
          onPress={() => setLockedTitle(null)}
          fullWidth
        />
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingBottom: spacing.xl,
  },
  body: {
    direction: 'ltr',
    padding: gutter,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  number: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  numberLocked: {
    backgroundColor: colors.surfaceMuted,
  },
  texts: {
    flex: 1,
    gap: spacing.xxs,
  },
  badge: {
    alignSelf: 'center',
  },
  empty: {
    marginTop: spacing.xxxl,
  },
  sheetItem: {
    marginBottom: spacing.xs,
  },
  sheetText: {
    marginBottom: spacing.lg,
  },
});
