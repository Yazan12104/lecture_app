import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { BrowseStackScreenProps } from '@/navigation/types';
import { Card, Header, IconChip, OfflineNotice, Screen, Text } from '@/shared/components';
import { gutter, spacing, useThemeColors } from '@/shared/theme';
import { directionalIcon } from '@/shared/utils';

import { catalogCopy } from '../copy';
import { catalogHalves, yearTitle } from '../data/constants';
import { useAllSubjects } from '../hooks';

export function SemestersScreen({
  navigation,
  route,
}: BrowseStackScreenProps<'Semesters'>) {
  const colors = useThemeColors();
  const { year, yearLabel } = route.params;
  const { data: allSubjects, isError, isRefetching, refetch } =
    useAllSubjects();

  const semesterCounts = new Map<number, number>();
  allSubjects?.forEach((subject) => {
    if (subject.year !== year) return;
    semesterCounts.set(
      subject.half,
      (semesterCounts.get(subject.half) ?? 0) + 1
    );
  });

  return (
    <Screen
      scroll
      edges={['bottom']}
      contentStyle={styles.screen}
      refreshing={isRefetching}
      onRefresh={() => {
        void refetch();
      }}
    >
      <Header
        brand
        title={yearLabel ?? yearTitle(year)}
        subtitle={catalogCopy.semesters.subtitle}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.body}>
        {isError ? <OfflineNotice style={styles.notice} /> : null}
        <View style={styles.list}>
          {catalogHalves.map((semester, index) => {
            const subjectCount = semesterCounts.get(semester.half);

            return (
              <Card
                key={semester.half}
                onPress={() =>
                  navigation.navigate('SubjectsList', {
                    year,
                    half: semester.half,
                    semesterLabel: semester.title,
                  })
                }
              >
                <View style={styles.row}>
                  <IconChip
                    icon="calendar-outline"
                    tone={index === 0 ? 'primary' : 'mint'}
                    size={48}
                  />
                  <View style={styles.texts}>
                    <Text variant="subtitle">{semester.title}</Text>
                    {subjectCount !== undefined ? (
                      <Text variant="caption">
                        {catalogCopy.semesters.subjectCount(subjectCount)}
                      </Text>
                    ) : null}
                  </View>
                  <Ionicons
                    name={directionalIcon.forward}
                    size={20}
                    color={colors.textSubtle}
                  />
                </View>
              </Card>
            );
          })}
        </View>
      </View>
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
  },
  list: {
    gap: spacing.md,
  },
  notice: {
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  texts: {
    flex: 1,
    gap: spacing.xxs,
  },
});
