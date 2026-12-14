import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { topFade, useThemeColors } from '@/shared/theme';

/** How far the fade reaches below the status bar. */
const FADE_BELOW_BAR = 18;
/** Darkness along the very top edge, where the white icons sit. */
const PEAK_OPACITY = 0.55;

/**
 * A soft navy fade over the top of the screen, so the white status-bar icons
 * (clock, battery, notifications) stay readable on a photo banner, and on
 * light content that has scrolled up under the bar.
 *
 * Mount it once, above the navigators. It never takes touches and is hidden
 * from screen readers.
 */
export function StatusBarScrim() {
  const colors = useThemeColors();
  const { top } = useSafeAreaInsets();
  const backgroundImage = useMemo(
    () => topFade(colors.navyDeep, PEAK_OPACITY),
    [colors.navyDeep],
  );

  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[styles.scrim, { height: top + FADE_BELOW_BAR, backgroundImage }]}
    />
  );
}

const styles = StyleSheet.create({
  scrim: {
    position: 'absolute',
    top: 0,
    start: 0,
    end: 0,
  },
});
