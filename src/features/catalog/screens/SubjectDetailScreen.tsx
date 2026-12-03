import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { RootStackScreenProps } from '@/navigation/types';
import {
  BrandWatermark,
  Button,
  Card,
  Header,
  PriceTag,
  ProgressBar,
  Screen,
  Text,
} from '@/shared/components';
import type { ContentSection, Subject } from '@/shared/types';
import { colors, gutter, radii, spacing } from '@/shared/theme';
import { directionalIcon } from '@/shared/utils';

import { catalogCopy } from '../copy';
import { subjects } from '../data/mock';

type SectionVisual = {
  icon: 'document-text-outline' | 'reader-outline' | 'help-circle-outline' | 'albums-outline';
  color: string;
  background: string;
};

const sectionVisuals: Record<ContentSection, SectionVisual> = {
  emergency_plans: {
    icon: 'document-text-outline',
    color: colors.dangerStrong,
    background: colors.dangerSoft,
  },
  summaries: {
    icon: 'reader-outline',
    color: colors.accentSky,
    background: colors.accentSkySoft,
  },
  past_exams: {
    icon: 'help-circle-outline',
    color: colors.accentMint,
    background: colors.accentMintSoft,
  },
  question_bank: {
    icon: 'albums-outline',
    color: colors.primaryStrong,
    background: colors.primarySoft,
  },
};

const sectionOrder: ContentSection[] = [
  'emergency_plans',
  'summaries',
  'past_exams',
  'question_bank',
];

function accessHeadline(subject: Subject) {
  switch (subject.access.status) {
    case 'unlocked':
    case 'free':
      return catalogCopy.detail.accessOpen;
    case 'partial':
      return catalogCopy.detail.accessPartial;
    case 'pending':
      return catalogCopy.detail.accessPending;
    default:
      return catalogCopy.detail.accessLocked;
  }
}

export function SubjectDetailScreen({
  navigation,
  route,
}: RootStackScreenProps<'SubjectDetail'>) {
  const subject =
    subjects.find((item) => item.id === route.params.subjectId) ?? subjects[0];
  const locked = subject.access.status === 'locked';
  const partial = subject.access.status === 'partial';
  const open = subject.access.status === 'unlocked' || subject.access.status === 'free';
  const accessVisual = locked
    ? {
        icon: 'lock-closed-outline' as const,
        color: colors.primaryStrong,
        background: colors.surface,
      }
    : partial
      ? {
          icon: 'lock-open-outline' as const,
          color: colors.warningStrong,
          background: colors.warningSoft,
        }
      : {
          icon: 'checkmark-circle' as const,
          color: colors.successStrong,
          background: colors.successSoft,
        };

  const openSection = (section: ContentSection) => {
    if (section === 'question_bank') {
      navigation.navigate('ContentViewer', {
        contentId: `${subject.id}-bank`,
        type: 'question_bank',
        title: catalogCopy.detail.sections.question_bank,
      });
      return;
    }

    navigation.navigate('ContentList', {
      subjectId: subject.id,
      section,
      title: catalogCopy.detail.sections[section],
    });
  };

  return (
    <Screen scroll edges={['bottom']} contentStyle={styles.screen}>
      <Header
        brand
        title={subject.title}
        subtitle={`${subject.code} · ${catalogCopy.subjects.credits(subject.credits)}`}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.body}>
        <Card tone={locked ? 'muted' : 'primarySoft'}>
          <View style={styles.accessRow}>
            <View
              style={[
                styles.accessIcon,
                { backgroundColor: accessVisual.background },
              ]}
            >
              <Ionicons
                name={accessVisual.icon}
                size={22}
                color={accessVisual.color}
              />
            </View>
            <View style={styles.grow}>
              <Text variant="bodyStrong">{accessHeadline(subject)}</Text>
              <Text variant="caption">{subject.access.description}</Text>
            </View>
          </View>
        </Card>

        <Card>
          <View style={styles.progressHead}>
            <Text variant="bodyStrong">{catalogCopy.detail.progressTitle}</Text>
            <Text variant="caption" color={colors.textMuted}>
              {catalogCopy.detail.progressValue}
            </Text>
          </View>
          <ProgressBar value={0.2} style={styles.progressBar} />
        </Card>

        <View style={styles.grid}>
          {sectionOrder.map((section) => {
            const visual = sectionVisuals[section];

            return (
              <Card
                key={section}
                onPress={() => openSection(section)}
                style={styles.sectionCell}
                contentStyle={styles.sectionCard}
              >
                <View style={styles.sectionTop}>
                  <View
                    style={[
                      styles.sectionIcon,
                      { backgroundColor: visual.background },
                    ]}
                  >
                    <Ionicons
                      name={visual.icon}
                      size={22}
                      color={visual.color}
                    />
                  </View>
                  <Ionicons
                    name={directionalIcon.forward}
                    size={16}
                    color={colors.textSubtle}
                  />
                </View>
                <View style={styles.sectionTexts}>
                  <Text variant="bodyStrong" numberOfLines={1}>
                    {catalogCopy.detail.sections[section]}
                  </Text>
                  <Text variant="caption" numberOfLines={1}>
                    {catalogCopy.detail.sectionHints[section]}
                  </Text>
                </View>
              </Card>
            );
          })}
        </View>

        {!open ? (
          <Card tone="navy" style={styles.unlock}>
            <BrandWatermark
              size={180}
              opacity={0.2}
              style={styles.unlockWatermark}
            />
            <Text variant="subtitle" color={colors.textOnDark}>
              {catalogCopy.detail.unlockTitle}
            </Text>
            <Text variant="caption" color={colors.textOnDarkMuted}>
              {catalogCopy.detail.unlockBody}
            </Text>
            <View style={styles.pricePill}>
              <PriceTag
                amount={subject.access.price}
                currency={subject.access.currency}
              />
            </View>
            <Button
              label={catalogCopy.detail.unlockAction}
              onPress={() =>
                navigation.navigate('UnlockSubject', {
                  subjectId: subject.id,
                })
              }
              fullWidth
            />
          </Card>
        ) : open ? (
          <Button
            label={catalogCopy.detail.continueAction}
            onPress={() => openSection('emergency_plans')}
            icon="play"
            fullWidth
          />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingBottom: spacing.xxxl,
  },
  body: {
    padding: gutter,
    gap: spacing.lg,
  },
  accessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  accessIcon: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grow: {
    flex: 1,
    gap: spacing.xxs,
  },
  progressHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  progressBar: {
    marginTop: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  sectionCell: {
    width: '48%',
  },
  sectionCard: {
    minHeight: 132,
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sectionIcon: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTexts: {
    gap: spacing.xxs,
  },
  unlock: {
    overflow: 'hidden',
    gap: spacing.md,
  },
  unlockWatermark: {
    position: 'absolute',
    end: -36,
    bottom: -44,
  },
  pricePill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
  },
});
