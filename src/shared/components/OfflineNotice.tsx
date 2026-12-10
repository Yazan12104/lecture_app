import { Ionicons } from '@expo/vector-icons';
import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { commonCopy } from '@/shared/copy';
import { colors, radii, spacing } from '@/shared/theme';

import { Text } from './Text';

type OfflineNoticeProps = {
  style?: StyleProp<ViewStyle>;
};

/** Shown above cached data when the latest refresh failed. */
export function OfflineNotice({ style }: OfflineNoticeProps) {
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

const styles = StyleSheet.create({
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
});
