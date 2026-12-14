import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { BrowseStackScreenProps } from '@/navigation/types';
import {
  Card,
  EmptyState,
  ErrorState,
  Header,
  IconChip,
  OfflineNotice,
  Screen,
  SkeletonCardList,
  Text,
  TextField,
} from '@/shared/components';
import { gutter, spacing, useThemeColors } from '@/shared/theme';
import { apiErrorCopy, directionalIcon } from '@/shared/utils';

import { catalogCopy } from '../copy';
import { halfTitle, yearTitle } from '../data/constants';
import { useSubjects } from '../hooks';

export function SubjectsListScreen({
  navigation,
  route,
}: BrowseStackScreenProps<'SubjectsList'>) {
  const colors = useThemeColors();
  const { year, half, semesterLabel } = route.params;
  const [query, setQuery] = useState('');
  const {
    data: subjects,
    isPending,
    isError,
    error,
    isRefetching,
    refetch,
  } = useSubjects({ year, half });

  const normalized = query.trim().toLowerCase();
  const items = (subjects ?? []).filter((subject) =>
    normalized ? subject.name.toLowerCase().includes(normalized) : true
  );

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
        title={semesterLabel ?? halfTitle(half)}
        subtitle={catalogCopy.subjects.subtitle}
        onBack={() => navigation.goBack()}
      >
        <TextField
          value={query}
          onChangeText={setQuery}
          placeholder={catalogCopy.subjects.searchPlaceholder}
          icon="search-outline"
        />
      </Header>

      <View style={styles.body}>
        {isError && subjects !== undefined ? <OfflineNotice /> : null}
        {isPending ? (
          <SkeletonCardList />
        ) : isError && subjects === undefined ? (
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
              (subjects ?? []).length === 0
                ? catalogCopy.subjects.emptyTitle
                : catalogCopy.subjects.noResultsTitle
            }
            body={
              (subjects ?? []).length === 0
                ? catalogCopy.subjects.emptyBody
                : catalogCopy.subjects.noResultsBody
            }
            style={styles.empty}
          />
        ) : (
          <>
            <Text variant="label" color={colors.textMuted}>
              {catalogCopy.subjects.resultCount(items.length)}
            </Text>

            <View style={styles.list}>
              {items.map((subject, index) => (
                <Card
                  key={subject.id}
                  onPress={() =>
                    navigation.getParent()?.navigate('SubjectDetail', {
                      subjectId: subject.id,
                      title: subject.name,
                    })
                  }
                >
                  <View style={styles.row}>
                    <IconChip
                      icon="book-outline"
                      tone={index % 2 === 0 ? 'primary' : 'mint'}
                      size={40}
                    />
                    <View style={styles.texts}>
                      <Text variant="subtitle" numberOfLines={2}>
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
                      size={20}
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

const styles = StyleSheet.create({
  screen: {
    paddingBottom: spacing.xl,
  },
  body: {
    direction: 'ltr',
    padding: gutter,
    gap: spacing.md,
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
