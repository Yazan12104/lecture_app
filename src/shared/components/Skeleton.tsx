import { useEffect, useState } from 'react';
import {
  Animated,
  Platform,
  StyleSheet,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { commonCopy } from '@/shared/copy';
import { radii, spacing, useThemeColors } from '@/shared/theme';

import { Card } from './Card';

type SkeletonProps = {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

export function Skeleton({
  width = '100%',
  height = 14,
  radius = radii.sm,
  style,
}: SkeletonProps) {
  const colors = useThemeColors();
  const [opacity] = useState(() => new Animated.Value(0.5));

  useEffect(() => {
    const useNativeDriver = Platform.OS !== 'web';
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver,
        }),
        Animated.timing(opacity, {
          toValue: 0.5,
          duration: 700,
          useNativeDriver,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: colors.skeleton,
          opacity,
        },
        style,
      ]}
    />
  );
}

type SkeletonCardListProps = {
  count?: number;
  variant?: 'row' | 'package';
  style?: StyleProp<ViewStyle>;
};

/** Card-shaped loading placeholders to prevent layout jumps on list screens. */
export function SkeletonCardList({
  count = 4,
  variant = 'row',
  style,
}: SkeletonCardListProps) {
  return (
    <View
      style={[styles.list, style]}
      accessibilityRole="progressbar"
      accessibilityLabel={commonCopy.states.loading}
    >
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index}>
          {variant === 'package' ? (
            <View style={styles.packageCard}>
              <View style={styles.row}>
                <Skeleton width={40} height={40} radius={13} />
                <View style={styles.texts}>
                  <Skeleton width="65%" height={16} />
                  <Skeleton width="40%" height={12} />
                </View>
                <Skeleton width={56} height={22} radius={radii.pill} />
              </View>
              <Skeleton width="92%" height={13} />
              <Skeleton width="55%" height={13} />
              <Skeleton width="100%" height={42} radius={radii.pill} />
            </View>
          ) : (
            <View style={styles.row}>
              <Skeleton width={40} height={40} radius={13} />
              <View style={styles.texts}>
                <Skeleton width="70%" height={15} />
                <Skeleton width="45%" height={12} />
              </View>
            </View>
          )}
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  texts: {
    flex: 1,
    gap: spacing.xs + 2,
  },
  packageCard: {
    gap: spacing.sm + 2,
  },
});
