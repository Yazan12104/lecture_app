import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { radii, useThemedStyles, type ThemeColors } from '@/shared/theme';

import { Text } from './Text';

export type IoniconName = ComponentProps<typeof Ionicons>['name'];

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'dark'
  | 'onDark';

export type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IoniconName;
  iconPosition?: 'start' | 'end';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
  testID?: string;
};

const surfaces = (colors: ThemeColors): Record<ButtonVariant, string> => ({
  primary: colors.primary,
  secondary: colors.primarySoft,
  ghost: colors.transparent,
  danger: colors.danger,
  dark: colors.navy,
  onDark: colors.transparent,
});

const pressedSurfaces = (colors: ThemeColors): Record<ButtonVariant, string> => ({
  primary: colors.primaryPressed,
  secondary: colors.primaryBorder,
  ghost: colors.primarySoft,
  danger: colors.dangerPressed,
  dark: colors.navySoft,
  onDark: colors.onDarkSurfaceStrong,
});

const foregrounds = (colors: ThemeColors): Record<ButtonVariant, string> => ({
  primary: colors.navy,
  secondary: colors.text,
  ghost: colors.text,
  danger: colors.textOnDark,
  dark: colors.textOnDark,
  onDark: colors.textOnDark,
});

const heights: Record<ButtonSize, number> = {
  sm: 40,
  md: 46,
  lg: 50,
};

const paddings: Record<ButtonSize, number> = {
  sm: 14,
  md: 18,
  lg: 22,
};

const iconSizes: Record<ButtonSize, number> = {
  sm: 16,
  md: 18,
  lg: 18,
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'start',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  accessibilityHint,
  testID,
}: ButtonProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  const isDisabled = disabled || loading;
  const fg = foregrounds(colors)[variant];
  const iconNode =
    icon && !loading ? (
      <Ionicons name={icon} size={iconSizes[size]} color={fg} />
    ) : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      hitSlop={size === 'sm' ? 4 : undefined}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: heights[size],
          paddingHorizontal: paddings[size],
          backgroundColor: pressed
            ? pressedSurfaces(colors)[variant]
            : surfaces(colors)[variant],
        },
        variant === 'secondary' && styles.secondaryBorder,
        variant === 'onDark' && styles.onDarkBorder,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={fg} />
      ) : iconPosition === 'start' ? (
        iconNode
      ) : null}
      <Text
        variant="button"
        style={[styles.label, { color: fg }]}
        numberOfLines={1}
      >
        {label}
      </Text>
      {!loading && iconPosition === 'end' ? iconNode : null}
    </Pressable>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    base: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      borderRadius: radii.pill,
    },
    secondaryBorder: {
      borderWidth: 1,
      borderColor: colors.primaryBorder,
    },
    onDarkBorder: {
      borderWidth: 1,
      borderColor: colors.onDarkBorder,
    },
    fullWidth: {
      alignSelf: 'stretch',
    },
    disabled: {
      opacity: 0.5,
    },
    label: {
      flexShrink: 1,
    },
  })
