import { useMemo, useRef } from 'react';
import { Animated, Easing } from 'react-native';

import { LOOP_DIRECTION } from './loopMotion';

/** Slow, soft landing: this is what makes the change of slide feel filmic. */
const SETTLE_MS = 640;
const SETTLE_EASING = Easing.bezier(0.22, 1, 0.36, 1);
const FLICK_LOOKAHEAD = 0.15; // seconds of current velocity added on release

/**
 * Endless horizontal pager. `position` is an ever-growing page number (it never
 * wraps, so going past the last slide just keeps counting and the slides are
 * looked up modulo their count). A drag moves it with the finger; letting go
 * settles on the nearest page, never more than one away.
 */
export function useLoopPager(
  position: Animated.Value,
  width: number,
  onSettled: (page: number) => void,
) {
  const rest = useRef(0); // page we are on, or heading to
  const start = useRef<number | null>(0);
  const animating = useRef(false);

  return useMemo(() => {
    const settleTo = (page: number) => {
      rest.current = page;
      animating.current = true;

      Animated.timing(position, {
        toValue: page,
        duration: SETTLE_MS,
        easing: SETTLE_EASING,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished) return;
        animating.current = false;
        onSettled(page);
      });
    };

    const begin = () => {
      if (!animating.current) {
        start.current = rest.current;
        return;
      }

      // Caught mid-settle: continue from wherever the page actually is.
      start.current = null;
      position.stopAnimation((value) => {
        animating.current = false;
        start.current = value;
        onSettled(Math.round(value));
      });
    };

    const drag = (dx: number) => {
      if (start.current === null) return;
      position.setValue(start.current + (LOOP_DIRECTION * dx) / width);
    };

    const release = (dx: number, vx: number) => {
      const from = start.current ?? rest.current;
      const base = Math.round(from);
      const value = from + (LOOP_DIRECTION * dx) / width;
      const velocity = (LOOP_DIRECTION * vx) / width;

      const projected = Math.round(value + velocity * FLICK_LOOKAHEAD);
      settleTo(Math.min(Math.max(projected, base - 1), base + 1));
    };

    /** For assistive tech: move one slide without a drag. */
    const step = (delta: 1 | -1) => settleTo(rest.current + delta);

    return { begin, drag, release, step };
  }, [position, width, onSettled]);
}
