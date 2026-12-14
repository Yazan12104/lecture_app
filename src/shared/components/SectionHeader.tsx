import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { spacing, touchTarget, useThemeColors } from '@/shared/theme';

import { Text } from './Text';

type SectionHeaderProps = {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
};

export function SectionHeader({
  title,
  actionLabel,
  onAction,
  style,
}: SectionHeaderProps) {
  const colors = useThemeColors();
  return (
    <View style={[styles.base, style]}>
      <Text variant="headline" style={styles.title}>
        {title}
      </Text>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          hitSlop={6}
          onPress={onAction}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          <Text variant="label" color={colors.primaryStrong}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    minHeight: touchTarget,
  },
  title: {
    flex: 1,
  },
  action: {
    minHeight: touchTarget,
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
