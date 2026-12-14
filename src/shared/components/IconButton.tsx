import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { radii, touchTarget, useThemedStyles, type ThemeColors } from '@/shared/theme';

import type { IoniconName } from './Button';

export type IconButtonTone = 'ghost' | 'surface' | 'navy' | 'onDark';

type IconButtonProps = {
  icon: IoniconName;
  label: string;
  onPress: () => void;
  tone?: IconButtonTone;
  size?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const backgrounds = (colors: ThemeColors): Record<IconButtonTone, string> => ({
  ghost: colors.transparent,
  surface: colors.surface,
  navy: colors.navy,
  onDark: colors.onDarkSurfaceStrong,
});

const foregrounds = (colors: ThemeColors): Record<IconButtonTone, string> => ({
  ghost: colors.text,
  surface: colors.text,
  navy: colors.textOnDark,
  onDark: colors.textOnDark,
});

export function IconButton({
  icon,
  label,
  onPress,
  tone = 'ghost',
  size = touchTarget,
  disabled = false,
  style,
}: IconButtonProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          width: size,
          height: size,
          backgroundColor: backgrounds(colors)[tone],
        },
        tone === 'surface' && styles.bordered,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Ionicons
        name={icon}
        size={Math.round(size * 0.5)}
        color={foregrounds(colors)[tone]}
      />
    </Pressable>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    base: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radii.circle,
    },
    bordered: {
      borderWidth: 1,
      borderColor: colors.border,
    },
    pressed: {
      opacity: 0.7,
    },
    disabled: {
      opacity: 0.4,
    },
  })
