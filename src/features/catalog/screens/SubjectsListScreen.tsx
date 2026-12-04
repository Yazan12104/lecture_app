import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { BrowseStackScreenProps } from '@/navigation/types';
import {
  Badge,
  Card,
  EmptyState,
  Header,
  IconChip,
  PriceTag,
  Screen,
  Text,
  TextField,
} from '@/shared/components';
import { colors, gutter, spacing } from '@/shared/theme';
import { directionalIcon, subjectIcon } from '@/shared/utils';
import type { Subject } from '@/shared/types';

import { catalogCopy } from '../copy';
import { subjects } from '../data/mock';

function accessBadge(subject: Subject) {
  switch (subject.access.status) {
    case 'unlocked':
    case 'free':
      return <Badge label={catalogCopy.subjects.open} tone="success" icon="checkmark" />;
    case 'partial':
      return <Badge label={catalogCopy.subjects.partial} tone="info" icon="lock-open-outline" />;
    case 'pending':
      return <Badge label={catalogCopy.subjects.pending} tone="warning" icon="time-outline" />;
    default:
      return <PriceTag amount={subject.access.price} currency={subject.access.currency} />;
  }
}

export function SubjectsListScreen({
  navigation,
  route,
}: BrowseStackScreenProps<'SubjectsList'>) {
  const [query, setQuery] = useState('');
  const normalized = query.trim();
  const items = subjects.filter(
    (subject) =>
      subject.title.includes(normalized) ||
      subject.code.toLowerCase().includes(normalized.toLowerCase()),
  );

  return (
    <Screen scroll edges={['bottom']} contentStyle={styles.screen}>
      <Header
        brand
        title={route.params.semesterLabel ?? catalogCopy.subjects.fallbackLabel}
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
        {items.length === 0 ? (
          <EmptyState
            brand
            title={catalogCopy.subjects.emptyTitle}
            body={catalogCopy.subjects.emptyBody}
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
                      title: subject.title,
                    })
                  }
                >
                  <View style={styles.row}>
                    <IconChip
                      icon={subjectIcon(subject.iconKey)}
                      tone={index % 2 === 0 ? 'primary' : 'mint'}
                      size={48}
                    />
                    <View style={styles.texts}>
                      <Text variant="subtitle" numberOfLines={1}>
                        {subject.title}
                      </Text>
                      <Text variant="caption">
                        {subject.code} ·{' '}
                        {catalogCopy.subjects.credits(subject.credits)}
                      </Text>
                    </View>
                    <Ionicons
                      name={directionalIcon.forward}
                      size={20}
                      color={colors.textSubtle}
                    />
                  </View>

                  <View style={styles.meta}>{accessBadge(subject)}</View>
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
  meta: {
    marginTop: spacing.md,
  },
  empty: {
    marginTop: spacing.xxxl,
  },
});
