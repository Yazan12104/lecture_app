import { Ionicons } from '@expo/vector-icons';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { radii, useThemedStyles, type ThemeColors } from '@/shared/theme';

import type { IoniconName } from './Button';
import { Text } from './Text';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IoniconName;
  style?: StyleProp<ViewStyle>;
};

export function Chip({
  label,
  selected = false,
  onPress,
  icon,
  style,
}: ChipProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  const body = (
    <>
      {icon ? (
        <Ionicons
          name={icon}
          size={15}
          color={selected ? colors.primaryStrong : colors.textMuted}
        />
      ) : null}
      <Text
        variant="label"
        style={[
          styles.label,
          { color: selected ? colors.primaryStrong : colors.textMuted },
        ]}
      >
        {label}
      </Text>
    </>
  );

  const baseStyle = [
    styles.base,
    selected ? styles.selected : styles.unselected,
    style,
  ];

  if (!onPress) return <View style={baseStyle}>{body}</View>;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [...baseStyle, pressed && styles.pressed]}
    >
      {body}
    </Pressable>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    base: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      borderRadius: radii.pill,
      borderWidth: 1,
      paddingHorizontal: 12,
      minHeight: 34,
    },
    selected: {
      backgroundColor: colors.primarySoft,
      borderColor: colors.primary,
    },
    unselected: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
    },
    label: {
      fontSize: 13,
      lineHeight: 20,
    },
    pressed: {
      opacity: 0.75,
    },
  })
