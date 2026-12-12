import {
  BottomTabBar,
  BottomTabBarHeightCallbackContext,
  BottomTabBarHeightContext,
  type BottomTabBarProps,
  type BottomTabNavigationEventMap,
  type BottomTabNavigationOptions,
  type BottomTabNavigationProp,
  type BottomTabNavigatorProps,
} from '@react-navigation/bottom-tabs';
import {
  createNavigatorFactory,
  type NavigatorTypeBagBase,
  type ParamListBase,
  type StaticConfig,
  type TabActionHelpers,
  type TabNavigationState,
  TabRouter,
  type TabRouterOptions,
  type TypedNavigator,
  useNavigationBuilder,
} from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Keyboard, StyleSheet, View } from 'react-native';
import {
  PanGestureHandler,
  State,
  type HandlerStateChangeEvent,
  type PanGestureHandlerEventPayload,
} from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/shared/theme';

import { sceneStyleFor, useTabPagerContext } from './tabPager';

/** A little longer than the slide animation (see `useTabPager`). */
const NEIGHBOUR_MOUNT_DELAY_MS = 600;

type ViewProps = {
  state: TabNavigationState<ParamListBase>;
  navigation: BottomTabBarProps['navigation'];
  descriptors: BottomTabBarProps['descriptors'];
};

/**
 * The tab view: every mounted tab is laid out side by side and moved by the
 * shared pager position, and one drag gesture moves them all.
 *
 * Why not the stock `BottomTabView`: it keeps the scenes of tabs you are not
 * on hidden (`display: none` on native) until its own transition starts, so a
 * tab could never be seen sliding in under your finger. Here a tab stays
 * visible (just off-screen) as long as it is mounted.
 *
 * The finger is tracked by the native pan handler straight into the pager's
 * animated values, so a busy JS thread can never freeze the page under it
 * (see `useTabPager`). Neighbouring tabs are mounted in idle time after each
 * settle, never at the moment a drag begins.
 *
 * Kept from the stock view: lazy mounting, the tab bar, its height context.
 * Dropped, because this app does not use them: screen headers, `popToTopOnBlur`,
 * `freezeOnBlur`, tab bar positions other than bottom.
 */
function PagerTabView({ state, navigation, descriptors }: ViewProps) {
  const pager = useTabPagerContext();
  const insets = useSafeAreaInsets();
  const activeIndex = state.index;
  const focusedKey = state.routes[activeIndex].key;

  // Tabs mount when first focused, or when a drag starts next to them.
  const [loaded, setLoaded] = useState<string[]>([focusedKey]);
  if (!loaded.includes(focusedKey)) setLoaded([...loaded, focusedKey]);

  const [tabBarHeight, setTabBarHeight] = useState(0);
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

  // A tab press, a swipe release or a deep link all end here: slide to it.
  useEffect(() => {
    pager.settleTo(activeIndex);
  }, [activeIndex, pager]);

  // Handlers read the live values from here, so they never change identity
  // (a changing handler is re-attached natively and can drop a touch).
  const latest = useRef({ activeIndex, routes: state.routes, navigation });
  useEffect(() => {
    latest.current = { activeIndex, routes: state.routes, navigation };
  });

  const mountAround = useCallback((index: number) => {
    const keys = [index - 1, index + 1]
      .map((neighbour) => latest.current.routes[neighbour]?.key)
      .filter((key): key is string => Boolean(key));

    setLoaded((current) => {
      const missing = keys.filter((key) => !current.includes(key));
      return missing.length > 0 ? [...current, ...missing] : current;
    });
  }, []);

  // Mount the next and previous tabs a moment after the slide has finished, so
  // a swipe finds them ready and no mount ever competes with a drag or a slide.
  useEffect(() => {
    const timer = setTimeout(() => mountAround(activeIndex), NEIGHBOUR_MOUNT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [activeIndex, mountAround]);

  const onStateChange = useCallback(
    (event: HandlerStateChangeEvent<PanGestureHandlerEventPayload>) => {
      const { state: gestureState, oldState, translationX, velocityX } =
        event.nativeEvent;

      if (gestureState === State.ACTIVE) {
        pager.begin();
        mountAround(latest.current.activeIndex); // fallback if idle mounting has not run yet
        return;
      }

      // Ended, cancelled or failed after having been active.
      if (oldState !== State.ACTIVE) return;

      const { activeIndex: current, routes, navigation: nav } = latest.current;
      const target = pager.end(translationX, velocityX);

      // The pager is already sliding; this moves the navigator's focus along.
      if (target !== current) nav.navigate(routes[target].name);
    },
    [mountAround, pager],
  );

  return (
    <View style={styles.root}>
      <PanGestureHandler
        enabled={!keyboardVisible}
        activeOffsetX={[-12, 12]}
        failOffsetY={[-18, 18]}
        onGestureEvent={pager.onGestureEvent}
        onHandlerStateChange={onStateChange}
      >
        {/* Must be an Animated component: a native `Animated.event` is only
            attached to the gesture stream through an Animated child. A plain
            View ignores it, and the page then moves only after release. */}
        <Animated.View style={styles.scenes}>
          {state.routes.map((route, index) => {
            if (!loaded.includes(route.key)) return null;

            const focused = index === activeIndex;

            return (
              <Animated.View
                key={route.key}
                pointerEvents={focused ? 'box-none' : 'none'}
                accessibilityElementsHidden={!focused}
                importantForAccessibility={focused ? 'auto' : 'no-hide-descendants'}
                style={[
                  StyleSheet.absoluteFill,
                  styles.scene,
                  sceneStyleFor(pager, index),
                ]}
              >
                <BottomTabBarHeightContext.Provider value={tabBarHeight}>
                  {descriptors[route.key].render()}
                </BottomTabBarHeightContext.Provider>
              </Animated.View>
            );
          })}
        </Animated.View>
      </PanGestureHandler>

      <BottomTabBarHeightCallbackContext.Provider value={setTabBarHeight}>
        <BottomTabBar
          state={state}
          descriptors={descriptors}
          navigation={navigation}
          insets={insets}
        />
      </BottomTabBarHeightCallbackContext.Provider>
    </View>
  );
}

function PagerTabNavigator({
  id,
  initialRouteName,
  backBehavior,
  UNSTABLE_routeNamesChangeBehavior,
  children,
  layout,
  screenListeners,
  screenOptions,
  screenLayout,
  UNSTABLE_router,
}: BottomTabNavigatorProps) {
  const { state, descriptors, navigation, render } = useNavigationBuilder<
    TabNavigationState<ParamListBase>,
    TabRouterOptions,
    TabActionHelpers<ParamListBase>,
    BottomTabNavigationOptions,
    BottomTabNavigationEventMap
  >(TabRouter, {
    id,
    initialRouteName,
    backBehavior,
    UNSTABLE_routeNamesChangeBehavior,
    children,
    layout,
    screenListeners,
    screenOptions,
    screenLayout,
    UNSTABLE_router,
  });

  return render(
    <PagerTabView
      state={state}
      navigation={navigation as ViewProps['navigation']}
      descriptors={descriptors as ViewProps['descriptors']}
    />,
  );
}

type PagerTabTypeBag<
  ParamList extends ParamListBase = ParamListBase,
  NavigatorID extends string | undefined = string | undefined,
> = {
  ParamList: ParamList;
  NavigatorID: NavigatorID;
  State: TabNavigationState<ParamList>;
  ScreenOptions: BottomTabNavigationOptions;
  EventMap: BottomTabNavigationEventMap;
  NavigationList: {
    [RouteName in keyof ParamList]: BottomTabNavigationProp<
      ParamList,
      RouteName,
      NavigatorID
    >;
  };
  Navigator: typeof PagerTabNavigator;
};

/** Same screens, options and typings as `createBottomTabNavigator`, with the pager view. */
export function createPagerTabNavigator<
  const ParamList extends ParamListBase,
  const NavigatorID extends string | undefined = string | undefined,
  const TypeBag extends NavigatorTypeBagBase = PagerTabTypeBag<
    ParamList,
    NavigatorID
  >,
  const Config extends StaticConfig<TypeBag> = StaticConfig<TypeBag>,
>(config?: Config): TypedNavigator<TypeBag, Config> {
  return createNavigatorFactory(PagerTabNavigator)(config);
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scenes: {
    flex: 1,
    overflow: 'hidden',
  },
  scene: {
    backgroundColor: colors.background,
  },
});
