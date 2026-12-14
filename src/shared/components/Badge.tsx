import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radii, spacing, useThemeColors, type ThemeColors } from '@/shared/theme';

import type { IoniconName } from './Button';
import { Text } from './Text';

export type BadgeTone =
  | 'neutral'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

type BadgeProps = {
  label: string;
  tone?: BadgeTone;
  variant?: 'soft' | 'solid';
  icon?: IoniconName;
  style?: StyleProp<ViewStyle>;
};

const softTones = (
  colors: ThemeColors,
): Record<BadgeTone, { bg: string; fg: string }> => ({
  neutral: { bg: colors.surfaceSunken, fg: colors.textMuted },
  primary: { bg: colors.primarySoft, fg: colors.primaryStrong },
  success: { bg: colors.successSoft, fg: colors.successStrong },
  warning: { bg: colors.warningSoft, fg: colors.warningStrong },
  danger: { bg: colors.dangerSoft, fg: colors.dangerStrong },
  info: { bg: colors.infoSoft, fg: colors.infoStrong },
});

const solidTones = (
  colors: ThemeColors,
): Record<BadgeTone, { bg: string; fg: string }> => ({
  neutral: { bg: colors.textMuted, fg: colors.textOnDark },
  primary: { bg: colors.primary, fg: colors.navyDeep },
  success: { bg: colors.success, fg: colors.navyDeep },
  warning: { bg: colors.warning, fg: colors.navyDeep },
  danger: { bg: colors.danger, fg: colors.textOnDark },
  info: { bg: colors.info, fg: colors.textOnDark },
});

export function Badge({
  label,
  tone = 'neutral',
  variant = 'soft',
  icon,
  style,
}: BadgeProps) {
  const colors = useThemeColors();
  const palette =
    variant === 'solid' ? solidTones(colors)[tone] : softTones(colors)[tone];

  return (
    <View
      style={[
        styles.base,
        { backgroundColor: palette.bg },
        style,
      ]}
    >
      {icon ? (
        <Ionicons name={icon} size={13} color={palette.fg} />
      ) : null}
      <Text variant="caption" style={[styles.label, { color: palette.fg }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.pill,
  },
  label: {
    fontSize: 11,
    lineHeight: 17,
  },
});
