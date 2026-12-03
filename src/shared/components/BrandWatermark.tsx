import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

type BrandWatermarkProps = {
  size?: number;
  opacity?: number;
  style?: StyleProp<ViewStyle>;
};

const universityFront = require('../../../assets/UniversityFrontview.png');

/**
 * The university building artwork used as brand texture on navy surfaces.
 * Decorative only: never focusable, never announced by screen readers.
 */
export function BrandWatermark({
  size = 220,
  opacity = 0.16,
  style,
}: BrandWatermarkProps) {
  return (
    <View pointerEvents="none" accessible={false} style={[styles.base, style]}>
      <Image
        source={universityFront}
        resizeMode="contain"
        accessible={false}
        style={{ width: size, height: size, opacity }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
