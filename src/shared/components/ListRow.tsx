import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { spacing, touchTarget, useThemedStyles, type ThemeColors } from '@/shared/theme';
import { directionalIcon } from '@/shared/utils';

import { Text } from './Text';

type ListRowProps = {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  showChevron?: boolean;
  last?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function ListRow({
  title,
  subtitle,
  leading,
  trailing,
  onPress,
  showChevron = Boolean(onPress),
  last = false,
  destructive = false,
  disabled = false,
  accessibilityLabel,
  style,
}: ListRowProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  const body = (
    <>
      {leading}
      <View style={styles.texts}>
        <Text
          variant="bodyStrong"
          color={destructive ? colors.dangerStrong : colors.text}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing}
      {showChevron ? (
        <Ionicons
          name={directionalIcon.forward}
          size={18}
          color={colors.textSubtle}
        />
      ) : null}
    </>
  );

  if (!onPress) {
    return (
      <View style={[styles.base, !last && styles.divider, style]}>{body}</View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        !last && styles.divider,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {body}
    </Pressable>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    base: {
      minHeight: touchTarget + 4,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingVertical: 10,
      paddingHorizontal: spacing.md + 2,
      backgroundColor: colors.surface,
    },
    divider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    texts: {
      flex: 1,
      gap: 2,
    },
    pressed: {
      backgroundColor: colors.surfaceMuted,
    },
    disabled: {
      opacity: 0.55,
    },
  })
