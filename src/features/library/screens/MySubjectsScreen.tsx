import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { RootStackScreenProps } from '@/navigation/types';
import {
  BrandWatermark,
  Card,
  EmptyState,
  IconChip,
  ProgressBar,
  Screen,
  Text,
} from '@/shared/components';
import { gutter, radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';
import { subjectIcon } from '@/shared/utils';

import { libraryCopy } from '../copy';
import { mySubjects } from '../data/mock';

export function MySubjectsScreen({ navigation }: RootStackScreenProps<'MySubjects'>) {
  const { colors, styles } = useThemedStyles(createStyles);
  const average = mySubjects.length
    ? Math.round(
        (mySubjects.reduce((sum, subject) => sum + subject.progress, 0) /
          mySubjects.length) *
          100,
      )
    : 0;

  return (
    <Screen scroll edges={['bottom']} contentStyle={styles.screen}>
      <View style={styles.body}>
        <Card tone="navy" style={styles.summary}>
          <BrandWatermark size={170} opacity={0.2} style={styles.summaryMark} />

          <View style={styles.summaryHead}>
            <View style={styles.summaryIcon}>
              <Ionicons
                name="school-outline"
                size={22}
                color={colors.textOnDark}
              />
            </View>
            <View style={styles.grow}>
              <Text variant="subtitle" color={colors.textOnDark}>
                {libraryCopy.summaryTitle}
              </Text>
              <Text variant="caption" color={colors.textOnDarkMuted}>
                {libraryCopy.summaryBody}
              </Text>
            </View>
          </View>

          <View style={styles.stats}>
            <View>
              <Text variant="display" color={colors.textOnDark}>
                {libraryCopy.progress(average)}
              </Text>
              <Text variant="caption" color={colors.textOnDarkMuted}>
                {libraryCopy.average}
              </Text>
            </View>
            <View style={styles.statsDivider} />
            <View>
              <Text variant="subtitle" color={colors.textOnDark}>
                {libraryCopy.subjectCount(mySubjects.length)}
              </Text>
            </View>
          </View>
        </Card>

        <Text variant="label" color={colors.textMuted}>
          {libraryCopy.sectionTitle}
        </Text>

        {mySubjects.length === 0 ? (
          <EmptyState
            brand
            title={libraryCopy.emptyTitle}
            body={libraryCopy.emptyBody}
            style={styles.empty}
          />
        ) : (
          <View style={styles.list}>
            {mySubjects.map((subject) => (
              <Card
                key={subject.id}
                onPress={() =>
                  navigation.navigate('SubjectDetail', {
                    subjectId: subject.id,
                    title: subject.title,
                  })
                }
              >
                <View style={styles.row}>
                  <IconChip
                    icon={subjectIcon(subject.iconKey)}
                    tone={subject.access === 'open' ? 'primary' : 'warning'}
                    size={46}
                  />
                  <View style={styles.grow}>
                    <Text variant="bodyStrong" numberOfLines={1}>
                      {subject.title}
                    </Text>
                    <Text variant="caption">
                      {subject.access === 'open'
                        ? libraryCopy.open
                        : libraryCopy.partial}
                    </Text>
                  </View>
                  <Text variant="label" color={colors.primaryStrong}>
                    {libraryCopy.progress(Math.round(subject.progress * 100))}
                  </Text>
                </View>
                <ProgressBar value={subject.progress} style={styles.progress} />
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
      padding: gutter,
      gap: spacing.md,
    },
    summary: {
      overflow: 'hidden',
      gap: spacing.lg,
    },
    summaryMark: {
      position: 'absolute',
      end: -36,
      top: -30,
    },
    summaryHead: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    summaryIcon: {
      width: 46,
      height: 46,
      borderRadius: radii.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.onDarkSurface,
    },
    stats: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.lg,
    },
    statsDivider: {
      width: StyleSheet.hairlineWidth,
      alignSelf: 'stretch',
      backgroundColor: colors.onDarkBorder,
    },
    grow: {
      flex: 1,
      gap: spacing.xxs,
    },
    list: {
      gap: spacing.md,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    progress: {
      marginTop: spacing.md,
    },
    empty: {
      marginTop: spacing.xxxl,
    },
  })
