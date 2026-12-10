import type { ReactNode } from 'react';
import {
  RefreshControl,
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, gutter, spacing } from '@/shared/theme';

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
      <ScrollView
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
      </ScrollView>
    );
  }

  return <View style={baseStyle}>{children}</View>;
}

const styles = {
  scrollContent: {
    flexGrow: 1,
  },
} as const;
