import type { ReactNode } from 'react';
import {
  RefreshControl,
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  KeyboardScrollProvider,
  useKeyboardAwareScroll,
} from '@/shared/hooks';
import { gutter, spacing, useThemeColors } from '@/shared/theme';

type Edge = 'top' | 'bottom';

type ScreenProps = {
  children: ReactNode;
  center?: boolean;
  padded?: boolean;
  edges?: Edge[];
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

export function Screen({
  children,
  center = false,
  padded = false,
  edges = [],
  scroll = false,
  refreshing = false,
  onRefresh,
  style,
  contentStyle,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  // Scrolling screens keep the focused input above the on-screen keyboard.
  const { scrollRef, onScroll, keyboardHeight, context } =
    useKeyboardAwareScroll(scroll);

  const baseStyle: StyleProp<ViewStyle> = [
    { flex: 1, backgroundColor: colors.background },
    edges.includes('top') && { paddingTop: insets.top },
    edges.includes('bottom') && { paddingBottom: insets.bottom },
    padded && {
      paddingHorizontal: gutter,
      paddingVertical: spacing.xxl,
    },
    center && { alignItems: 'center', justifyContent: 'center' },
    style,
  ];

  if (scroll) {
    return (
      <KeyboardScrollProvider value={context}>
        <ScrollView
          ref={scrollRef}
          onScroll={onScroll}
          scrollEventThrottle={16}
          style={baseStyle}
          contentContainerStyle={[styles.scrollContent, contentStyle]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            ) : undefined
          }
        >
          {children}
          {keyboardHeight > 0 ? <View style={{ height: keyboardHeight }} /> : null}
        </ScrollView>
      </KeyboardScrollProvider>
    );
  }

  return <View style={baseStyle}>{children}</View>;
}

const styles = {
  scrollContent: {
    flexGrow: 1,
  },
} as const;
