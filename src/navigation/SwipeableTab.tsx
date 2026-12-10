import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  CommonActions,
  useNavigation,
  useNavigationState,
} from '@react-navigation/native';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import { isRTL } from '@/shared/utils';

import type { MainTabParamList } from './types';

const TAB_ORDER: (keyof MainTabParamList)[] = [
  'HomeTab',
  'BrowseTab',
  'PackagesTab',
  'OrdersTab',
  'ProfileTab',
];

const SWIPE_DISTANCE = 56;
const SWIPE_VELOCITY = 500;

type SwipeableTabProps = {
  children: ReactNode;
};

/**
 * Horizontal swipe between the five bottom tabs.
 *
 * - The gesture is mirrored for RTL: swiping toward the next page (right)
 *   advances, while the opposite direction goes back.
 * - `failOffsetY` lets ScrollViews keep their vertical behaviour.
 * - The gesture is disabled while the keyboard is open, so dragging the
 *   cursor inside a search field never changes tabs.
 */
export function SwipeableTab({ children }: SwipeableTabProps) {
  const navigation =
    useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const activeIndex = useNavigationState((state) => state.index);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () =>
      setKeyboardVisible(true),
    );
    const hide = Keyboard.addListener('keyboardDidHide', () =>
      setKeyboardVisible(false),
    );

    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(!keyboardVisible)
        .activeOffsetX([-18, 18])
        .failOffsetY([-14, 14])
        .onEnd((event) => {
          const isFlick = Math.abs(event.velocityX) >= SWIPE_VELOCITY;
          const isLongEnough =
            Math.abs(event.translationX) >= SWIPE_DISTANCE;

          if (!isFlick && !isLongEnough) return;
          if (
            Math.abs(event.translationX) <= Math.abs(event.translationY)
          ) {
            return;
          }

          const goNext = isRTL
            ? event.translationX > 0
            : event.translationX < 0;
          const target = TAB_ORDER[activeIndex + (goNext ? 1 : -1)];

          if (target) {
            navigation.dispatch(CommonActions.navigate({ name: target }));
          }
        })
        .runOnJS(true),
    [activeIndex, keyboardVisible, navigation],
  );

  return (
    <GestureDetector gesture={gesture}>
      <View style={styles.root}>{children}</View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
