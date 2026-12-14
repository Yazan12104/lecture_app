import { useEffect, useMemo, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Image,
  StyleSheet,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { sunHaze, useThemeColors } from '@/shared/theme';

type RadiantPhotoProps = {
  /** Square image whose edges already fade to transparent (see scripts/make_radial_photos.py). */
  source: ImageSourcePropType;
  /** Diameter in dp. */
  size: number;
  /** Colour of the light behind the figure. */
  color?: string;
  /** 0-1.5; scales the haze. */
  intensity?: number;
  /** Slowly swell the light, as if it were alive. Skipped when "reduce motion" is on. */
  breathing?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * A round photo that looks lit from within: a tinted disc and a wide, soft
 * halo sit behind it (`sunHaze`), and the photo's transparent edges let that
 * light show through. Reusable for any photo prepared the same way.
 */
export function RadiantPhoto({
  source,
  size,
  color,
  intensity = 1,
  breathing = false,
  accessibilityLabel,
  style,
}: RadiantPhotoProps) {
  const colors = useThemeColors();
  const tint = color ?? colors.primary;
  const haze = useMemo(
    () => sunHaze(tint, size, intensity),
    [tint, size, intensity],
  );
  const swell = useBreathing(breathing);

  return (
    <View
      style={[{ width: size, height: size }, style]}
      accessible={Boolean(accessibilityLabel)}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
      accessibilityLabel={accessibilityLabel}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius: size / 2,
            backgroundColor: haze.core,
            boxShadow: haze.glow,
            transform: [{ scale: swell }],
          },
        ]}
      />
      <Image
        source={source}
        resizeMode="cover"
        style={{ width: size, height: size }}
      />
    </View>
  );
}

/** 1 -> 1.06 -> 1, forever, on the native driver. Stays at 1 when off or when the OS asks for less motion. */
function useBreathing(enabled: boolean) {
  const [value] = useState(() => new Animated.Value(1));
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (active) setReduceMotion(reduced);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!enabled || reduceMotion) return;

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(value, {
          toValue: 1.06,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(value, {
          toValue: 1,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();

    return () => {
      loop.stop();
      value.setValue(1);
    };
  }, [enabled, reduceMotion, value]);

  return value;
}
