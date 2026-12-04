import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { RootStackScreenProps } from '@/navigation/types';
import {
  Badge,
  BottomSheet,
  Button,
  Card,
  Header,
  ProgressBar,
  Screen,
  Text,
} from '@/shared/components';
import type { ContentSection, ContentType } from '@/shared/types';
import { colors, gutter, radii, spacing } from '@/shared/theme';
import { directionalIcon } from '@/shared/utils';

import { catalogCopy } from '../copy';
import { subjects } from '../data/mock';

const items = Array.from({ length: 7 }, (_, index) => ({
  id: `item-${index + 1}`,
  pages: 12 + index * 2,
  progress: index === 1 ? 0.55 : 0,
}));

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
  const [locked, setLocked] = useState(false);
  const section = route.params.section;
  const subject =
    subjects.find((item) => item.id === route.params.subjectId) ?? subjects[0];
  const fullyOpen =
    subject.access.status === 'unlocked' || subject.access.status === 'free';
  const freeCount =
    fullyOpen ||
    (subject.access.includesSummaries && section === 'summaries')
      ? items.length
      : subject.access.freeDocuments;

  const open = (item: (typeof items)[number], index: number) => {
    if (index >= freeCount) {
      setLocked(true);
      return;
    }

    navigation.navigate('ContentViewer', {
      contentId: item.id,
      type: contentTypes[section],
      title: `${catalogCopy.contentList.itemPrefix[section]} ${index + 1}`,
    });
  };

  return (
    <Screen scroll edges={['bottom']} contentStyle={styles.screen}>
      <Header
        brand
        title={route.params.title ?? catalogCopy.contentList.fallbackTitle}
        subtitle={subject.title}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.body}>
        {items.map((item, index) => {
          const accessible = index < freeCount;

          return (
            <Card
              key={item.id}
              onPress={() => open(item, index)}
            >
              <View style={styles.row}>
                <View
                  style={[
                    styles.number,
                    !accessible && styles.numberLocked,
                  ]}
                >
                  <Text variant="bodyStrong" color={colors.primaryStrong}>
                    {index + 1}
                  </Text>
                </View>

                <View style={styles.texts}>
                  <Text variant="bodyStrong" numberOfLines={1}>
                    {`${catalogCopy.contentList.itemPrefix[section]} ${index + 1}`}
                  </Text>
                  <Text variant="caption">
                    {catalogCopy.contentList.pageCount(item.pages)}
                  </Text>
                  {item.progress > 0 ? (
                    <ProgressBar
                      value={item.progress}
                      height={5}
                      style={styles.progress}
                    />
                  ) : null}
                </View>

                {accessible ? (
                  <Ionicons
                    name={directionalIcon.forward}
                    size={18}
                    color={colors.textSubtle}
                  />
                ) : (
                  <Badge
                    label={catalogCopy.contentList.lockedBadge}
                    tone="warning"
                    icon="lock-closed"
                    style={styles.badge}
                  />
                )}
              </View>
            </Card>
          );
        })}
      </View>

      <BottomSheet
        visible={locked}
        onClose={() => setLocked(false)}
        title={catalogCopy.contentList.sheetTitle}
      >
        <Text variant="body" color={colors.textMuted} style={styles.sheetText}>
          {catalogCopy.contentList.sheetBody}
        </Text>
        <Button
          label={catalogCopy.contentList.sheetAction}
          onPress={() => {
            setLocked(false);
            navigation.navigate('UnlockSubject', {
              subjectId: route.params.subjectId,
            });
          }}
          fullWidth
        />
      </BottomSheet>
    </Screen>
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
  progress: {
    marginTop: spacing.xs,
  },
  badge: {
    alignSelf: 'center',
  },
  sheetText: {
    marginBottom: spacing.lg,
  },
});
