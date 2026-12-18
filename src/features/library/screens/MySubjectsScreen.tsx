import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { RootStackScreenProps } from '@/navigation/types';
import {
  BrandWatermark,
  Card,
  EmptyState,
  IconChip,
  Screen,
  Text,
} from '@/shared/components';
import { useCachedMySubjects } from '@/shared/hooks';
import { gutter, radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';
import { directionalIcon } from '@/shared/utils';

import { libraryCopy } from '../copy';

/**
 * Reads the same persisted catalog cache as Home: no request is made here.
 * A subject appears when its cached content has something the student can
 * access.
 */
export function MySubjectsScreen({ navigation }: RootStackScreenProps<'MySubjects'>) {
  const { colors, styles } = useThemedStyles(createStyles);
  const { subjects, ready } = useCachedMySubjects();

  const availableTotal = subjects.reduce(
    (sum, subject) => sum + subject.accessibleCount,
    0
  );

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
                {subjects.length}
              </Text>
              <Text variant="caption" color={colors.textOnDarkMuted}>
                {libraryCopy.savedSubjects}
              </Text>
            </View>
            <View style={styles.statsDivider} />
            <View style={styles.grow}>
              <Text variant="subtitle" color={colors.textOnDark}>
                {libraryCopy.availableItems(availableTotal)}
              </Text>
            </View>
          </View>
        </Card>

        <Text variant="label" color={colors.textMuted}>
          {libraryCopy.sectionTitle}
        </Text>

        {!ready ? null : subjects.length === 0 ? (
          <EmptyState
            brand
            title={libraryCopy.emptyTitle}
            body={libraryCopy.emptyBody}
            style={styles.empty}
          />
        ) : (
          <View style={styles.list}>
            {subjects.map((subject) => (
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
                    icon="book-outline"
                    tone={subject.access === 'open' ? 'primary' : 'warning'}
                    size={46}
                  />
                  <View style={styles.grow}>
                    <Text variant="bodyStrong" numberOfLines={2}>
                      {subject.title}
                    </Text>
                    <Text variant="caption">
                      {subject.access === 'open'
                        ? libraryCopy.open
                        : libraryCopy.partial}
                    </Text>
                    <Text variant="caption" color={colors.primaryStrong}>
                      {libraryCopy.availableOf(
                        subject.accessibleCount,
                        subject.totalCount
                      )}
                    </Text>
                  </View>
                  <Ionicons
                    name={directionalIcon.forward}
                    size={18}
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
    empty: {
      marginTop: spacing.xxxl,
    },
  });
