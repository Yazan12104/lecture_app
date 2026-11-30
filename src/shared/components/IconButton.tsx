import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radii, touchTarget } from '@/shared/theme';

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

const backgrounds: Record<IconButtonTone, string> = {
  ghost: colors.transparent,
  surface: colors.surface,
  navy: colors.navy,
  onDark: 'rgba(255, 255, 255, 0.14)',
};

const foregrounds: Record<IconButtonTone, string> = {
  ghost: colors.text,
  surface: colors.navy,
  navy: colors.textOnDark,
  onDark: colors.textOnDark,
};

export function IconButton({
  icon,
  label,
  onPress,
  tone = 'ghost',
  size = touchTarget,
  disabled = false,
  style,
}: IconButtonProps) {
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
          backgroundColor: backgrounds[tone],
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
        color={foregrounds[tone]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
});
