import { Ionicons } from '@expo/vector-icons';
import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { commonCopy } from '@/shared/copy';
import { radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';

import { Text } from './Text';

type OfflineNoticeProps = {
  style?: StyleProp<ViewStyle>;
};

/** Shown above cached data when the latest refresh failed. */
export function OfflineNotice({ style }: OfflineNoticeProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  return (
    <View
      style={[styles.base, style]}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
    >
      <Ionicons
        name="cloud-offline-outline"
        size={18}
        color={colors.warningStrong}
      />
      <Text variant="caption" color={colors.warningStrong} style={styles.text}>
        {commonCopy.states.offlineCached}
      </Text>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    base: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: colors.warningSoft,
      borderRadius: radii.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    text: {
      flex: 1,
    },
  })
