import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { BrowseStackScreenProps } from '@/navigation/types';
import { Card, Header, OfflineNotice, Screen, Text } from '@/shared/components';
import { NotificationBell } from '@/shared/notifications';
import { banners, gutter, radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';
import { directionalIcon } from '@/shared/utils';

import { catalogCopy } from '../copy';
import { catalogYears } from '../data/constants';
import { useAllSubjects } from '../hooks';

export function YearsScreen({ navigation }: BrowseStackScreenProps<'Years'>) {
  const { colors, styles } = useThemedStyles(createStyles);
  const { data: allSubjects, isError, isRefetching, refetch } =
    useAllSubjects();

  const subjectCounts = new Map<number, number>();
  allSubjects?.forEach((subject) => {
    subjectCounts.set(subject.year, (subjectCounts.get(subject.year) ?? 0) + 1);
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
        banner={banners.browse}
        title={catalogCopy.years.title}
        subtitle={catalogCopy.years.subtitle}
        right={
          <NotificationBell
            onPress={() => navigation.navigate('Notifications')}
          />
        }
      />

      <View style={styles.body}>
        {isError ? <OfflineNotice style={styles.notice} /> : null}
        <View style={styles.grid}>
          {catalogYears.map((year) => {
            const current = year.year === 1;
            const subjectCount = subjectCounts.get(year.year);

            return (
              <Card
                key={year.year}
                tone={current ? 'primarySoft' : 'surface'}
                onPress={() =>
                  navigation.navigate('Semesters', {
                    year: year.year,
                    yearLabel: year.title,
                  })
                }
                style={styles.cardCell}
                contentStyle={styles.card}
              >
                <View style={styles.top}>
                  <View
                    style={[
                      styles.number,
                      current ? styles.numberCurrent : styles.numberDefault,
                    ]}
                  >
                    <Text
                      variant="display"
                      color={current ? colors.primaryStrong : colors.text}
                    >
                      {year.year}
                    </Text>
                  </View>
                  <Ionicons
                    name={directionalIcon.forward}
                    size={18}
                    color={colors.textSubtle}
                  />
                </View>

                <View style={styles.texts}>
                  <Text variant="subtitle">{year.title}</Text>
                  {subjectCount !== undefined ? (
                    <Text variant="caption">
                      {catalogCopy.years.subjectCount(subjectCount)}
                    </Text>
                  ) : null}
                </View>
              </Card>
            );
          })}
        </View>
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
      padding: gutter,
    },
    notice: {
      marginBottom: spacing.md,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.md,
    },
    cardCell: {
      width: '48%',
    },
    card: {
      minHeight: 148,
      justifyContent: 'space-between',
    },
    top: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
    },
    number: {
      width: 52,
      height: 52,
      borderRadius: radii.lg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    numberCurrent: {
      backgroundColor: colors.surface,
    },
    numberDefault: {
      backgroundColor: colors.primarySoft,
    },
    texts: {
      gap: spacing.xxs,
    },
  })
