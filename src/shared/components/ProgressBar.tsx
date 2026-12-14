import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radii, useThemedStyles, type ThemeColors } from '@/shared/theme';

type ProgressBarProps = {
  value: number;
  height?: number;
  tone?: 'primary' | 'success' | 'warning';
  style?: StyleProp<ViewStyle>;
};

const tones = (colors: ThemeColors) =>
  ({
    primary: colors.primaryStrong,
    success: colors.success,
    warning: colors.warning,
  }) as const;

export function ProgressBar({
  value,
  height = 8,
  tone = 'primary',
  style,
}: ProgressBarProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  const ratio = Math.min(Math.max(value, 0), 1);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }}
      style={[
        styles.track,
        { height, borderRadius: height / 2 },
        style,
      ]}
    >
      <View
        style={{
          width: `${ratio * 100}%`,
          height,
          borderRadius: height / 2,
          backgroundColor: tones(colors)[tone],
        }}
      />
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    track: {
      width: '100%',
      overflow: 'hidden',
      backgroundColor: colors.surfaceSunken,
      borderRadius: radii.pill,
    },
  })
