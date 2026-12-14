import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { withAlpha, type Banner, useThemeColors } from '@/shared/theme';

import { bannerFit, type Size } from './bannerLayout';

type BannerBackdropProps = {
  banner: Banner;
  /** Navy veil over the art so white text stays readable (0 = none). */
  scrim?: number;
  /** Best guess of the area, so the art is already in place on the first frame. */
  initialSize?: Size;
};

/**
 * Full-bleed banner art for a header. It measures the area it fills and gives
 * the image an exact size and position (`bannerFit`), so it never depends on
 * how a platform treats a bundled image's own pixel size.
 * Decorative: hidden from screen readers.
 */
export function BannerBackdrop({
  banner,
  scrim = 0.2,
  initialSize,
}: BannerBackdropProps) {
  const colors = useThemeColors();
  const [size, setSize] = useState<Size | null>(initialSize ?? null);

  return (
    <View
      pointerEvents="none"
      style={styles.area}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setSize((current) =>
          current &&
          Math.abs(current.width - width) < 1 &&
          Math.abs(current.height - height) < 1
            ? current
            : { width, height },
        );
      }}
    >
      {size ? (
        <Image
          source={banner.source}
          resizeMode="cover"
          // Android fades images in over 300 ms by default; a banner should
          // simply be there.
          fadeDuration={0}
          accessible={false}
          style={[styles.image, bannerFit(banner.source, size)]}
        />
      ) : null}
      {scrim > 0 ? (
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: withAlpha(colors.navyDeep, scrim) },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  area: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  image: {
    position: 'absolute',
  },
});
