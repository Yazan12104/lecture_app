import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useThemedStyles, type ThemeColors } from '@/shared/theme';

type BrandMarkProps = {
  accessibilityLabel: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

const scepter = require('../../../../assets/scepter.png');

/** Framed app mark. The scepter artwork is light, so the frame is on-dark. */
export function BrandMark({
  accessibilityLabel,
  size = 56,
  style,
}: BrandMarkProps) {
  const { styles } = useThemedStyles(createStyles);
  return (
    <View
      style={[
        styles.frame,
        { width: size, height: size, borderRadius: size * 0.32 },
        style,
      ]}
    >
      <Image
        source={scepter}
        resizeMode="contain"
        accessible
        accessibilityRole="image"
        accessibilityLabel={accessibilityLabel}
        style={{ width: size * 0.76, height: size * 0.76 }}
      />
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    frame: {
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.onDarkSurface,
      borderWidth: 1,
      borderColor: colors.onDarkBorder,
    },
  })
