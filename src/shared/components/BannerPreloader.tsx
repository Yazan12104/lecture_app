import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { banners } from '@/shared/theme';

import { bannerFit, bannerHeaderHeight } from './bannerLayout';

/**
 * Draws every tab banner once, invisibly, at the size the headers use, so the
 * images are loaded and decoded before the first swipe or tab press instead
 * of when a tab appears. Mount it once, near the tabs.
 */
export function BannerPreloader() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const area = { width, height: bannerHeaderHeight(insets.top) };

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.hidden, area]}
    >
      {Object.values(banners).map((banner, index) => (
        <Image
          key={index}
          source={banner.source}
          fadeDuration={0}
          style={[styles.image, bannerFit(banner.source, area)]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  hidden: {
    position: 'absolute',
    top: 0,
    left: 0,
    opacity: 0,
    overflow: 'hidden',
  },
  image: {
    position: 'absolute',
  },
});
