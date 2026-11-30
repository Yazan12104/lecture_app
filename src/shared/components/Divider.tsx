import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/shared/theme';

type DividerProps = {
  inset?: number;
  style?: StyleProp<ViewStyle>;
};

export function Divider({ inset = 0, style }: DividerProps) {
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

const styles = StyleSheet.create({
  line: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
});
