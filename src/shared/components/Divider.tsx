import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useThemedStyles, type ThemeColors } from '@/shared/theme';

type DividerProps = {
  inset?: number;
  style?: StyleProp<ViewStyle>;
};

export function Divider({ inset = 0, style }: DividerProps) {
  const { styles } = useThemedStyles(createStyles);
  return (
    <View
      style={[
        styles.line,
        inset > 0 && { marginStart: inset },
        style,
      ]}
    />
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    line: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
  })
