import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '@/shared/theme';

type StickyFooterProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * Absolute bottom bar for the primary action. Screens using it must add
 * bottom padding to their scroll content so the last row is not covered.
 */
export function StickyFooter({ children, style }: StickyFooterProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.base,
        { paddingBottom: insets.bottom + spacing.md },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    position: 'absolute',
    start: 0,
    end: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
});
