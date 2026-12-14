import {
  ActivityIndicator,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { commonCopy } from '@/shared/copy';
import { spacing, useThemeColors } from '@/shared/theme';

import { Text } from './Text';

type LoadingStateProps = {
  label?: string;
  style?: StyleProp<ViewStyle>;
};

export function LoadingState({
  label = commonCopy.states.loading,
  style,
}: LoadingStateProps) {
  const colors = useThemeColors();
  return (
    <View
      style={[styles.base, style]}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
    >
      <ActivityIndicator size="large" color={colors.primary} />
      <Text variant="caption" align="center">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxxl,
  },
});
