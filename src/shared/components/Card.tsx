import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, radii, shadows, spacing } from '@/shared/theme';

export type CardTone = 'surface' | 'muted' | 'navy' | 'primarySoft';

type CardProps = {
  children: ReactNode;
  tone?: CardTone;
  padded?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const tones: Record<CardTone, ViewStyle> = {
  surface: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  muted: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.transparent,
  },
  navy: {
    backgroundColor: colors.navy,
    borderColor: colors.transparent,
  },
  primarySoft: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
  },
};

export function Card({
  children,
  tone = 'surface',
  padded = true,
  onPress,
  accessibilityLabel,
  style,
}: CardProps) {
  const content = (
    <View
      style={[
        styles.base,
        tones[tone],
        padded && styles.padded,
        tone === 'surface' && shadows.sm,
        style,
      ]}
    >
      {children}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => (pressed ? styles.pressed : null)}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.lg,
    borderWidth: 1,
  },
  padded: {
    padding: spacing.lg,
  },
  pressed: {
    opacity: 0.85,
  },
});
