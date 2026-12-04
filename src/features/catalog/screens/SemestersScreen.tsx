import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { BrowseStackScreenProps } from '@/navigation/types';
import {
  Card,
  EmptyState,
  Header,
  IconChip,
  Screen,
  Text,
} from '@/shared/components';
import { colors, gutter, spacing } from '@/shared/theme';
import { directionalIcon } from '@/shared/utils';

import { catalogCopy } from '../copy';
import { semesters } from '../data/mock';

export function SemestersScreen({
  navigation,
  route,
}: BrowseStackScreenProps<'Semesters'>) {
  const yearSemesters = semesters.filter(
    (semester) => semester.yearId === route.params.yearId,
  );

  return (
    <Screen scroll edges={['bottom']} contentStyle={styles.screen}>
      <Header
        brand
        title={route.params.yearLabel ?? catalogCopy.semesters.fallbackTitle}
        subtitle={catalogCopy.semesters.subtitle}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.body}>
        {yearSemesters.length === 0 ? (
          <EmptyState
            brand
            title={catalogCopy.semesters.emptyTitle}
            body={catalogCopy.semesters.emptyBody}
            style={styles.empty}
          />
        ) : (
          <View style={styles.list}>
            {yearSemesters.map((semester, index) => (
              <Card
                key={semester.id}
                onPress={() =>
                  navigation.navigate('SubjectsList', {
                    yearId: semester.yearId,
                    semesterId: semester.id,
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
                    {semester.subjectCount ? (
                      <Text variant="caption">
                        {catalogCopy.semesters.subjectCount(
                          semester.subjectCount,
                        )}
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
            ))}
          </View>
        )}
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  texts: {
    flex: 1,
    gap: spacing.xxs,
  },
  empty: {
    marginTop: spacing.xxxl,
  },
});
