import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Animated, Easing } from 'react-native';

import { isRTL } from '@/shared/utils';

import type { MainTabParamList } from './types';

export const TAB_ORDER: (keyof MainTabParamList)[] = [
  'HomeTab',
  'BrowseTab',
  'PackagesTab',
  'OrdersTab',
  'ProfileTab',
];

/**
 * +1 when the next tab sits to the left (RTL): dragging right moves forward.
 * Everything that converts between pixels and tab positions uses this.
 */
export const PAGE_DIRECTION = isRTL ? 1 : -1;

/** Past the first/last tab the page still follows the finger, but heavily damped. */
const EDGE_RESISTANCE = 0.3;
/** How far ahead (in seconds of current velocity) a release is projected. */
const FLICK_LOOKAHEAD = 0.15;

export type TabPager = {
  /**
   * Fractional tab index, already edge-damped: 1 = Browse is exactly in view,
   * 1.4 = 40% of the way to Packages. Derived on the native side from the
   * settled position plus the live drag.
   */
  position: Animated.AnimatedInterpolation<number>;
  width: number;
  /**
   * Pass as the pan gesture's `onUpdate` (with `useAnimated: true`): tracks the
   * finger without touching the JS thread.
   */
  onGestureEvent: (...args: unknown[]) => void;
  /** The pan became active. */
  begin: () => void;
  /**
   * The pan ended or was cancelled. Starts settling and returns the tab it is
   * settling on (at most one step from where the drag began).
   */
  end: (translationX: number, velocityX: number) => number;
  /** Animate to a tab (tab-bar press, deep link). Jumps further than one tab instantly. */
  settleTo: (index: number) => void;
};

/**
 * Drives the horizontal pager behind the bottom tabs.
 *
 * Two animated values, in pixels along the finger's axis:
 *  - `base`: where the pager rests; only ever moved by the settle animation.
 *  - `drag`: the live finger translation; written by the native gesture
 *    handler through `Animated.event`, so following the finger needs no JS.
 * `position` = (base + drag), converted to tabs and edge-damped. JS only steps
 * in when a drag starts or ends, so a busy JS thread can delay the settle by a
 * moment but can never freeze the page under the finger.
 *
 * A token guards every settle: a new drag or a newer settle invalidates the
 * older one, so a late callback can never fight the finger.
 */
export function useTabPager(width: number): TabPager {
  const [base] = useState(() => new Animated.Value(0));
  const [drag] = useState(() => new Animated.Value(0));

  const rest = useRef(0); // tab we are on, or settling on
  const startPx = useRef<number | null>(0); // `base` when the current drag began
  const basePx = useRef(0); // last `base` JS knows for sure
  const settling = useRef(false);
  const token = useRef(0);

  const pager = useMemo<TabPager>(() => {
    const last = TAB_ORDER.length - 1;
    const toPx = (page: number) => page * width * PAGE_DIRECTION;
    const toPage = (px: number) => (px * PAGE_DIRECTION) / width;

    const pages = Animated.multiply(
      Animated.add(base, drag),
      PAGE_DIRECTION / width,
    );

    // Same slope in and out of range, but flattened past the ends.
    const position = pages.interpolate({
      inputRange: [-4, 0, last, last + 4],
      outputRange: [-4 * EDGE_RESISTANCE, 0, last, last + 4 * EDGE_RESISTANCE],
    });

    // The gesture library's event layout: `nativeEvent.handlerData.<field>`.
    const onGestureEvent = Animated.event(
      [{ nativeEvent: { handlerData: { translationX: drag } } }],
      { useNativeDriver: true },
    ) as unknown as (...args: unknown[]) => void;

    /** Runs the settle animation from an already-known pixel position. */
    const settleFrom = (fromPx: number, index: number) => {
      const id = ++token.current;
      rest.current = index;
      const target = toPx(index);
      const distance = Math.abs(target - fromPx) / width;

      if (distance < 0.001) {
        settling.current = false;
        basePx.current = target;
        base.setValue(target);
        return;
      }

      if (distance > 1.01) {
        // The tabs in between may not be mounted; do not slide over blanks.
        settling.current = false;
        basePx.current = target;
        base.setValue(target);
        return;
      }

      settling.current = true;
      basePx.current = target; // best guess if a drag interrupts before it is read back
      Animated.timing(base, {
        toValue: target,
        duration: Math.round(200 + 180 * distance),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished || id !== token.current) return;
        settling.current = false;
        basePx.current = target;
      });
    };

    const settleTo = (index: number) => {
      // Already heading there (for example the gesture settled and then the
      // navigation state caught up): leave the running animation alone.
      if (settling.current && rest.current === index) return;

      const id = ++token.current;
      base.stopAnimation((current) => {
        if (id !== token.current) return; // a drag or a newer settle took over
        settleFrom(current, index);
      });
    };

    const begin = () => {
      token.current += 1;
      settling.current = false;
      startPx.current = null;

      // Freeze a running settle where it is and learn that position.
      base.stopAnimation((current) => {
        startPx.current = current;
        basePx.current = current;
      });
    };

    const end = (translationX: number, velocityX: number) => {
      const from = startPx.current ?? basePx.current;
      const total = from + translationX; // finger-axis px, undamped
      const origin = Math.round(toPage(from));
      const velocity = toPage(velocityX); // tabs per second

      const projected = Math.round(toPage(total) + velocity * FLICK_LOOKAHEAD);
      const target = Math.min(
        Math.max(projected, origin - 1, 0),
        origin + 1,
        last,
      );

      // Fold the drag into `base` without a visible change, then settle.
      basePx.current = total;
      base.setValue(total);
      drag.setValue(0);
      startPx.current = total;
      settleFrom(total, target);

      return target;
    };

    return { position, width, onGestureEvent, begin, end, settleTo };
  }, [base, drag, width]);

  // A new width (rotation, split screen) changes what a tab is in pixels.
  useEffect(() => {
    const px = rest.current * width * PAGE_DIRECTION;
    basePx.current = px;
    base.setValue(px);
  }, [base, width]);

  return pager;
}

/** Style for the scene of tab `index`: it sits `index - position` pages away. */
export function sceneStyleFor(pager: TabPager, index: number) {
  const offset = PAGE_DIRECTION * pager.width;

  return {
    transform: [
      {
        translateX: pager.position.interpolate({
          inputRange: [index - 1, index, index + 1],
          outputRange: [-offset, 0, offset],
        }),
      },
    ],
  };
}

export const TabPagerContext = createContext<TabPager | null>(null);

export function useTabPagerContext(): TabPager {
  const pager = useContext(TabPagerContext);
  if (!pager) throw new Error('useTabPagerContext must be used inside MainTabs');
  return pager;
}
