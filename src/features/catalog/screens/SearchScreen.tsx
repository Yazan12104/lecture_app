import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { RootStackScreenProps } from '@/navigation/types';
import {
  BrandWatermark,
  Card,
  EmptyState,
  IconChip,
  Screen,
  Text,
  TextField,
} from '@/shared/components';
import { colors, gutter, radii, spacing } from '@/shared/theme';
import { directionalIcon, subjectIcon } from '@/shared/utils';

import { catalogCopy } from '../copy';
import { subjects } from '../data/mock';

export function SearchScreen({ navigation }: RootStackScreenProps<'Search'>) {
  const [query, setQuery] = useState('');
  const normalized = query.trim();
  const items = normalized
    ? subjects.filter(
        (subject) =>
          subject.title.includes(normalized) ||
          subject.code.toLowerCase().includes(normalized.toLowerCase()),
      )
    : subjects;

  return (
    <Screen scroll edges={['bottom']} contentStyle={styles.screen}>
      <View style={styles.body}>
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

        {normalized.length > 0 && items.length === 0 ? (
          <EmptyState
            brand
            title={catalogCopy.search.emptyTitle}
            body={catalogCopy.search.emptyBody}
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
                      title: subject.title,
                    })
                  }
                >
                  <View style={styles.row}>
                    <IconChip
                      icon={subjectIcon(subject.iconKey)}
                      tone="primary"
                      size={46}
                    />
                    <View style={styles.texts}>
                      <Text variant="bodyStrong" numberOfLines={1}>
                        {subject.title}
                      </Text>
                      <Text variant="caption">{subject.code}</Text>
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

const styles = StyleSheet.create({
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
});
