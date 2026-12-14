import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card, Screen, Text } from '@/shared/components';
import { commonCopy } from '@/shared/copy';
import { gutter, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';

import { authCopy } from '../copy';
import { BrandMark } from './BrandMark';

type AuthFormProps = { title: string; body: string; children: ReactNode };

export function AuthForm({ title, body, children }: AuthFormProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.heroInner}>
          <View style={styles.brandRow}>
            <BrandMark size={44} accessibilityLabel={authCopy.brandMark} />
            <Text variant="label" color={colors.textOnDarkMuted}>
              {commonCopy.appName}
            </Text>
          </View>
          <Text variant="title" color={colors.textOnDark}>
            {title}
          </Text>
          <Text variant="body" color={colors.textOnDarkMuted}>
            {body}
          </Text>
        </View>
      </View>
      <View style={styles.cardWrap}>
        <Card style={styles.card}>{children}</Card>
      </View>
    </Screen>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    content: {
      paddingBottom: spacing.xxxl,
    },
    hero: {
      backgroundColor: colors.navy,
      paddingHorizontal: gutter,
      paddingTop: spacing.xxl,
      paddingBottom: spacing.giant,
      borderBottomLeftRadius: 32,
      borderBottomRightRadius: 32,
    },
    heroInner: {
      width: '100%',
      maxWidth: 560,
      alignSelf: 'center',
      gap: spacing.sm,
    },
    brandRow: {
      direction: 'rtl',
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      marginBottom: spacing.xs,
    },
    cardWrap: {
      width: '100%',
      maxWidth: 560,
      alignSelf: 'center',
      paddingHorizontal: gutter,
      marginTop: -spacing.xxl,
    },
    card: {
      gap: spacing.lg,
    },
  })
