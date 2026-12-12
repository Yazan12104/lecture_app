import { Animated } from 'react-native';

import { isRTL } from '@/shared/utils';

/** +1 in RTL: dragging right moves forward and the next page enters from the left. */
export const LOOP_DIRECTION = isRTL ? 1 : -1;

/**
 * `position` is an ever-growing page number (it keeps counting past the last
 * slide so the carousel loops). This folds it into `[0, count)` for anything
 * that is defined per slide: orbs, tints, dots.
 */
export function foldPosition(position: Animated.Value, count: number) {
  return Animated.modulo(position, count);
}

/**
 * Outputs per slide -> an interpolation over the folded position that comes
 * back to the first value at `count`, so the last-to-first step is as smooth as
 * any other.
 */
export function perSlide(
  folded: ReturnType<typeof foldPosition>,
  values: number[],
) {
  return folded.interpolate({
    inputRange: values.map((_, index) => index).concat(values.length),
    outputRange: values.concat(values[0]),
  });
}

/** 1 while slide `index` is the one in view, fading to 0 a full slide away. */
export function perSlideFocus(
  folded: ReturnType<typeof foldPosition>,
  count: number,
  index: number,
  idle = 0,
  active = 1,
) {
  const values = Array.from({ length: count }, (_, slide) =>
    slide === index ? active : idle,
  );
  return perSlide(folded, values);
}

const SAMPLES = 17; // piecewise-linear approximation of a curve over d in [-1, 1]

/**
 * Style value for the slide numbered `slide`, as a function of
 * `d = position - slide` (0 = centred, +1 = one slide gone, -1 = one slide
 * still to come). Sampled so any easing curve can be written as a plain function.
 */
export function byDistance(
  position: Animated.Value,
  slide: number,
  curve: (d: number) => number,
) {
  const distances = Array.from(
    { length: SAMPLES },
    (_, i) => -1 + (2 * i) / (SAMPLES - 1),
  );

  return position.interpolate({
    inputRange: distances.map((d) => slide + d),
    outputRange: distances.map(curve),
  });
}

export const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);
