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
  OfflineNotice,
  PriceTag,
  Screen,
  Text,
} from '@/shared/components';
import { useQuizProgressSummary } from '@/shared/store/quizStorage';
import type { ContentSection, ContentType } from '@/shared/types';
import { gutter, radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';
import { apiErrorCopy, directionalIcon } from '@/shared/utils';

import type { CatalogContentItem } from '../api';
import { catalogCopy, contentProgressLabel } from '../copy';
import { useSectionContent, useSubject } from '../hooks';

const contentTypes: Record<ContentSection, ContentType> = {
  emergency_plans: 'emergency_plan',
  summaries: 'summary',
  past_exams: 'past_exam',
  question_bank: 'question_bank',
};

function purchaseTableName(section: ContentSection): string {
  switch (section) {
    case 'summaries':
      return 'summuries';
    case 'emergency_plans':
      return 'emergency_plan';
    case 'past_exams':
      return 'past_exams';
    case 'question_bank':
      return 'questions_banks';
  }
}

export function ContentListScreen({
  navigation,
  route,
}: RootStackScreenProps<'ContentList'>) {
  const { colors, styles } = useThemedStyles(createStyles);
  const { subjectId, section } = route.params;
  const [lockedItem, setLockedItem] = useState<CatalogContentItem | null>(null);

  const subjectQuery = useSubject(subjectId);
  const contentQuery = useSectionContent(subjectId, section);

  const items = contentQuery.data ?? [];
  const progressSummary = useQuizProgressSummary(items.map((item) => item.id));

  const open = (item: (typeof items)[number]) => {
    const itemTitle =
      item.title ??
      catalogCopy.detail.sections.question_bank;

    if (item.locked) {
      setLockedItem(item);
      return;
    }

    navigation.navigate('ContentViewer', {
      contentId: item.id,
      type: contentTypes[section],
      title: itemTitle,
      subjectName: subjectQuery.data?.name ?? route.params.subjectTitle,
    });
  };

  return (
    <>
      <Screen
        scroll
        edges={['bottom']}
        contentStyle={styles.screen}
        refreshing={contentQuery.isRefetching}
        onRefresh={() => {
          void contentQuery.refetch();
        }}
      >
        <Header
          brand
          title={route.params.title ?? catalogCopy.contentList.fallbackTitle}
          subtitle={
            subjectQuery.data?.name ?? route.params.subjectTitle ?? undefined
          }
          onBack={() => navigation.goBack()}
        />

        <View style={styles.body}>
          {contentQuery.isError && contentQuery.data !== undefined ? (
            <OfflineNotice />
          ) : null}
          {contentQuery.isPending ? (
            <LoadingState />
          ) : contentQuery.isError && contentQuery.data === undefined ? (
            <ErrorState
              {...apiErrorCopy(contentQuery.error)}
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
                      <View style={styles.trailing}>
                        <Badge
                          label={catalogCopy.contentList.lockedBadge}
                          tone="warning"
                          icon="lock-closed"
                        />
                        <PriceTag amount={item.price} size="sm" />
                      </View>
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
        visible={lockedItem !== null}
        onClose={() => setLockedItem(null)}
        title={catalogCopy.contentList.sheetTitle}
      >
        {lockedItem ? (
          <>
            <Text variant="bodyStrong" style={styles.sheetItem}>
              {lockedItem.title ??
                catalogCopy.detail.sections.question_bank}
            </Text>
            <View style={styles.sheetPrice}>
              <Text variant="bodyStrong">
                {catalogCopy.contentList.priceLabel}
              </Text>
              <PriceTag amount={lockedItem.price} size="lg" />
            </View>
          </>
        ) : null}
        <Text variant="body" color={colors.textMuted} style={styles.sheetText}>
          {catalogCopy.contentList.sheetBody}
        </Text>
        <Button
          label={catalogCopy.contentList.buyAction}
          onPress={() => {
            const item = lockedItem;
            setLockedItem(null);
            if (item) {
              navigation.navigate('UnlockSubject', {
                tableName: purchaseTableName(section),
                itemId: item.id,
                title:
                  item.title ?? catalogCopy.detail.sections.question_bank,
                price: item.price,
              });
            }
          }}
          fullWidth
        />
      </BottomSheet>
    </>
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
    trailing: {
      alignItems: 'center',
      gap: spacing.xs,
      alignSelf: 'center',
    },
    empty: {
      marginTop: spacing.xxxl,
    },
    sheetItem: {
      marginBottom: spacing.xs,
    },
    sheetPrice: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.lg,
    },
    sheetText: {
      marginBottom: spacing.lg,
    },
  })
