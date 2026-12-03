import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { BrowseStackScreenProps } from '@/navigation/types';
import { Card, Header, Screen, Text } from '@/shared/components';
import { colors, gutter, radii, spacing } from '@/shared/theme';
import { directionalIcon } from '@/shared/utils';

import { catalogCopy } from '../copy';
import { years } from '../data/mock';

export function YearsScreen({ navigation }: BrowseStackScreenProps<'Years'>) {
  return (
    <Screen scroll edges={['bottom']} contentStyle={styles.screen}>
      <Header
        brand
        title={catalogCopy.years.title}
        subtitle={catalogCopy.years.subtitle}
      />

      <View style={styles.body}>
        <View style={styles.grid}>
          {years.map((year) => {
            const current = year.order === 1;

            return (
              <Card
                key={year.id}
                tone={current ? 'primarySoft' : 'surface'}
                onPress={() =>
                  navigation.navigate('Semesters', {
                    yearId: year.id,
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
                      color={current ? colors.primaryStrong : colors.navy}
                    >
                      {year.order}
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
                  {year.subjectCount ? (
                    <Text variant="caption">
                      {catalogCopy.years.subjectCount(year.subjectCount)}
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

const styles = StyleSheet.create({
  screen: {
    paddingBottom: spacing.xl,
  },
  body: {
    padding: gutter,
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
});
