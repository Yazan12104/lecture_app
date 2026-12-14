import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useThemeColors, type ThemeColors } from '@/shared/theme';

import type { IoniconName } from './Button';

export type IconChipTone =
  | 'primary'
  | 'mint'
  | 'sky'
  | 'peach'
  | 'success'
  | 'warning'
  | 'danger';

type IconChipProps = {
  icon: IoniconName;
  tone?: IconChipTone;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

const tones = (
  colors: ThemeColors,
): Record<IconChipTone, { background: string; foreground: string }> => ({
  primary: { background: colors.primarySoft, foreground: colors.primaryStrong },
  mint: { background: colors.accentMintSoft, foreground: colors.accentMint },
  sky: { background: colors.accentSkySoft, foreground: colors.accentSky },
  peach: { background: colors.accentPeachSoft, foreground: colors.accentPeach },
  success: { background: colors.successSoft, foreground: colors.successStrong },
  warning: { background: colors.warningSoft, foreground: colors.warningStrong },
  danger: { background: colors.dangerSoft, foreground: colors.dangerStrong },
});

/** Rounded icon tile used by subject rows, section grids and menu rows. */
export function IconChip({
  icon,
  tone = 'primary',
  size = 40,
  style,
}: IconChipProps) {
  const colors = useThemeColors();
  const palette = tones(colors)[tone];

  return (
    <View
      style={[
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: size * 0.32,
          backgroundColor: palette.background,
        },
        style,
      ]}
    >
      <Ionicons
        name={icon}
        size={Math.round(size * 0.48)}
        color={palette.foreground}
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
