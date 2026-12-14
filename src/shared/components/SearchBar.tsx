import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';

import { Text } from './Text';

type SearchBarProps = {
  placeholder: string;
  onPress: () => void;
  accessibilityLabel?: string;
};

/**
 * Read-only search entry. It looks like a field but opens the Search modal,
 * which owns the input and results.
 */
export function SearchBar({
  placeholder,
  onPress,
  accessibilityLabel,
}: SearchBarProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? placeholder}
      onPress={onPress}
      style={({ pressed }) => [styles.base, pressed && styles.pressed]}
    >
      <Ionicons name="search-outline" size={20} color={colors.textMuted} />
      <Text variant="body" color={colors.textMuted} style={styles.label} numberOfLines={1}>
        {placeholder}
      </Text>
      <View style={styles.tune}>
        <Ionicons name="options-outline" size={18} color={colors.primaryStrong} />
      </View>
    </Pressable>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    base: {
      minHeight: 46,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm + 2,
      paddingHorizontal: spacing.md + 2,
      borderRadius: radii.pill,
      backgroundColor: colors.surface,
    },
    label: {
      flex: 1,
    },
    tune: {
      width: 30,
      height: 30,
      borderRadius: radii.circle,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primarySoft,
    },
    pressed: {
      opacity: 0.9,
    },
  })
