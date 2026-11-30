import type { ViewStyle } from 'react-native';

const shadow = (y: number, blur: number, alpha: number): ViewStyle => ({
  boxShadow: `0px ${y}px ${blur}px rgba(16, 26, 48, ${alpha})`,
});

/**
 * `boxShadow` works on native (New Architecture, RN 0.76+) and on web,
 * and unlike `shadow*` it does not warn in the web runtime.
 */
export const shadows = {
  none: {},
  sm: shadow(1, 3, 0.06),
  md: shadow(4, 14, 0.08),
  lg: shadow(12, 32, 0.14),
  navy: {
    boxShadow: `0px 10px 30px rgba(16, 26, 48, 0.28)`,
  },
} satisfies Record<string, ViewStyle>;

export const durations = {
  fast: 120,
  normal: 220,
  slow: 360,
} as const;
