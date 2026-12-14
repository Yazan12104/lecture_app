import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { RootStackScreenProps } from '@/navigation/types';
import {
  BrandWatermark,
  Card,
  EmptyState,
  ErrorState,
  IconChip,
  OfflineNotice,
  Screen,
  SkeletonCardList,
  Text,
  TextField,
} from '@/shared/components';
import { gutter, radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';
import { apiErrorCopy, directionalIcon } from '@/shared/utils';

import { catalogCopy } from '../copy';
import { halfTitle, yearTitle } from '../data/constants';
import { useAllSubjects } from '../hooks';

export function SearchScreen({ navigation }: RootStackScreenProps<'Search'>) {
  const { colors, styles } = useThemedStyles(createStyles);
  const [query, setQuery] = useState('');
  const normalized = query.trim().toLowerCase();
  const { data, isPending, isError, error, isRefetching, refetch } =
    useAllSubjects();

  const subjects = data ?? [];
  const items = normalized
    ? subjects.filter((subject) =>
        subject.name.toLowerCase().includes(normalized)
      )
    : subjects;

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
      <View style={styles.body}>
        {isError && data !== undefined ? <OfflineNotice /> : null}

        <TextField
          value={query}
          onChangeText={setQuery}
          placeholder={catalogCopy.search.placeholder}
          accessibilityLabel={catalogCopy.search.a11yField}
          icon="search-outline"
          autoFocus
          returnKeyType="search"
        />

        {normalized.length === 0 ? (
          <Card tone="navy" style={styles.hint}>
            <BrandWatermark size={150} opacity={0.2} style={styles.hintMark} />
            <View style={styles.hintIcon}>
              <Ionicons
                name="search-outline"
                size={22}
                color={colors.textOnDark}
              />
            </View>
            <View style={styles.grow}>
              <Text variant="subtitle" color={colors.textOnDark}>
                {catalogCopy.search.hintTitle}
              </Text>
              <Text variant="caption" color={colors.textOnDarkMuted}>
                {catalogCopy.search.hintBody}
              </Text>
            </View>
          </Card>
        ) : null}

        {isPending ? (
          <SkeletonCardList />
        ) : isError && data === undefined ? (
          <ErrorState
            {...apiErrorCopy(error)}
            onRetry={() => {
              void refetch();
            }}
          />
        ) : items.length === 0 ? (
          <EmptyState
            brand
            title={
              normalized.length > 0
                ? catalogCopy.search.emptyTitle
                : catalogCopy.subjects.emptyTitle
            }
            body={
              normalized.length > 0
                ? catalogCopy.search.emptyBody
                : catalogCopy.subjects.emptyBody
            }
            style={styles.empty}
          />
        ) : (
          <>
            <Text variant="label" color={colors.textMuted}>
              {normalized.length > 0
                ? catalogCopy.search.resultsTitle
                : catalogCopy.search.allTitle}
            </Text>

            <View style={styles.list}>
              {items.map((subject) => (
                <Card
                  key={subject.id}
                  onPress={() =>
                    navigation.navigate('SubjectDetail', {
                      subjectId: subject.id,
                      title: subject.name,
                    })
                  }
                >
                  <View style={styles.row}>
                    <IconChip icon="book-outline" tone="primary" size={40} />
                    <View style={styles.texts}>
                      <Text variant="bodyStrong" numberOfLines={2}>
                        {subject.name}
                      </Text>
                      <Text variant="caption">
                        {catalogCopy.subjects.meta(
                          yearTitle(subject.year),
                          halfTitle(subject.half)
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
          </>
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
    hint: {
      overflow: 'hidden',
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      marginTop: spacing.xs,
    },
    hintMark: {
      position: 'absolute',
      end: -30,
      bottom: -40,
    },
    hintIcon: {
      width: 46,
      height: 46,
      borderRadius: radii.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.onDarkSurface,
    },
    grow: {
      flex: 1,
      gap: spacing.xxs,
    },
    list: {
      gap: spacing.sm,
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
  })
