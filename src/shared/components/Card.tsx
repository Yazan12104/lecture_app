import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { radii, shadows, spacing, useThemeColors, type ThemeColors } from '@/shared/theme';

export type CardTone = 'surface' | 'muted' | 'navy' | 'primarySoft';

type CardProps = {
  children: ReactNode;
  tone?: CardTone;
  padded?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Layout for the inner surface; use it for row/grid styles on pressable cards. */
  contentStyle?: StyleProp<ViewStyle>;
};

const cardTones = (colors: ThemeColors): Record<CardTone, ViewStyle> => ({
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
});

export function Card({
  children,
  tone = 'surface',
  padded = true,
  onPress,
  accessibilityLabel,
  style,
  contentStyle,
}: CardProps) {
  const colors = useThemeColors();
  const cardStyle = [
    styles.base,
    cardTones(colors)[tone],
    padded && styles.padded,
    tone === 'surface' && shadows.sm,
  ];

  const content = (
    <View
      style={[
        cardStyle,
        onPress && styles.pressableContent,
        contentStyle,
        !onPress && style,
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
      style={({ pressed }) => [style, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.md,
    borderWidth: 1,
  },
  padded: {
    padding: spacing.md,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.985 }],
  },
  pressableContent: {
    alignSelf: 'stretch',
  },
});
