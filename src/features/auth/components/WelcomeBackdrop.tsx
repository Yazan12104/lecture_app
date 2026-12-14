import { useMemo } from 'react';
import { Animated, StyleSheet, useWindowDimensions, View } from 'react-native';

import {
  glowTones,
  lighten,
  radialGlow,
  verticalVignette,
  withAlpha,
  useThemedStyles,
  type ThemeColors,
} from '@/shared/theme';

import { foldPosition, perSlide, perSlideFocus } from '../loopMotion';

type WelcomeBackdropProps = {
  /** Ever-growing page number of the carousel; the backdrop follows it. */
  position: Animated.Value;
  /** One tone per slide; the background tint crossfades between them. */
  tones: readonly string[];
};

/** How much darker the background is than the raw navy + tints. */
const BACKGROUND_DIM = 0.1;

type OrbPose = [x: number, y: number, scale: number];

type Orb = {
  color: string;
  size: number;
  /** Where the orb sits for each slide (x, y as fractions of the screen). */
  path: OrbPose[];
};

// Two orbs. Each slide moves them to a new corner and a new size, so every
// swipe reshapes the light in the room.
const ORBS: Orb[] = [
  {
    color: glowTones.periwinkle,
    size: 440,
    path: [
      [0.84, 0.14, 1.05],
      [0.1, 0.24, 1.25],
      [0.8, 0.5, 0.85],
      [0.18, 0.1, 1.1],
      [0.92, 0.34, 1.3],
    ],
  },
  {
    color: glowTones.azure,
    size: 350,
    path: [
      [0.1, 0.9, 1.0],
      [0.92, 0.8, 0.8],
      [0.2, 0.72, 1.3],
      [0.86, 0.92, 1.0],
      [0.08, 0.6, 0.9],
    ],
  },
];

/**
 * The Welcome background: deep navy, a tint per slide that dissolves into the
 * next, two glowing orbs that drift and resize with the carousel, and a soft
 * vignette on top that gives it depth. Everything is driven by the
 * carousel's position on the native driver, so it tracks the finger.
 */
export function WelcomeBackdrop({ position, tones }: WelcomeBackdropProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  const { width, height } = useWindowDimensions();
  const count = tones.length;

  const folded = useMemo(() => foldPosition(position, count), [position, count]);

  const orbs = useMemo(
    () =>
      ORBS.map((orb) => ({
        ...orb,
        translateX: perSlide(
          folded,
          orb.path.map(([x]) => x * width - orb.size / 2),
        ),
        translateY: perSlide(
          folded,
          orb.path.map(([, y]) => y * height - orb.size / 2),
        ),
        scale: perSlide(
          folded,
          orb.path.map(([, , scale]) => scale),
        ),
      })),
    [folded, width, height],
  );

  const tints = useMemo(
    () =>
      tones.map((tone, index) => ({
        color: withAlpha(tone, 0.18),
        opacity: perSlideFocus(folded, count, index),
      })),
    [folded, tones, count],
  );

  return (
    <View pointerEvents="none" style={styles.root}>
      {tints.map((tint, index) => (
        <Animated.View
          key={index}
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: tint.color, opacity: tint.opacity },
          ]}
        />
      ))}

      {/* Dims the base and the tints (10%), under the orbs, so the orbs stand out. */}
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: withAlpha(colors.black, BACKGROUND_DIM) },
        ]}
      />

      {orbs.map((orb) => (
        <Animated.View
          key={orb.color}
          style={[
            styles.orb,
            {
              width: orb.size,
              height: orb.size,
              borderRadius: orb.size / 2,
              // Wide, Gaussian falloff: no edge, no rings.
              backgroundImage: radialGlow(orb.color, 0.95),
              transform: [
                { translateX: orb.translateX },
                { translateY: orb.translateY },
                { scale: orb.scale },
              ],
            },
          ]}
        >
          {/* A hotter, lighter core makes it read as a light source. */}
          <View
            style={{
              width: orb.size * 0.5,
              height: orb.size * 0.5,
              borderRadius: orb.size * 0.25,
              backgroundImage: radialGlow(lighten(orb.color, 0.5), 1),
            }}
          />
        </Animated.View>
      ))}

      {/* Soft vignette: edges sink into the dark, the middle stays luminous. */}
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundImage: verticalVignette(colors.navyDeep, { top: 0.28, bottom: 0.6 }) },
        ]}
      />
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    root: {
      ...StyleSheet.absoluteFill,
      backgroundColor: colors.navyDeep,
      overflow: 'hidden',
    },
    orb: {
      position: 'absolute',
      left: 0,
      top: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })
