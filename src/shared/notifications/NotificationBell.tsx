import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Text } from '@/shared/components';
import { useIsVerified } from '@/shared/store/session';
import { fontFamily, radii, useThemedStyles, type ThemeColors } from '@/shared/theme';

import { notificationsCopy } from './copy';
import { useUnreadCount } from './hooks';

type NotificationBellProps = {
  onPress: () => void;
  tone?: 'onDark' | 'surface';
  size?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Bell + unread bubble. It polls only while its screen is focused, so the
 * five tab roots never run five timers at once.
 */
export function NotificationBell({
  onPress,
  tone = 'onDark',
  size = 38,
  style,
}: NotificationBellProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  const focused = useIsFocused();
  const verified = useIsVerified();
  const { count, more } = useUnreadCount(focused);

  // Nothing to show (or fetch) until the account is approved.
  if (!verified) return null;

  const isOnDark = tone === 'onDark';
  const label =
    count > 0 ? notificationsCopy.a11y.unread(count) : notificationsCopy.a11y.bell;
  const badgeLabel = more ? `${count}+` : count > 99 ? '99+' : String(count);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          width: size,
          height: size,
          backgroundColor: isOnDark
            ? colors.onDarkSurfaceStrong
            : colors.surface,
        },
        !isOnDark && styles.bordered,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Ionicons
        name="notifications-outline"
        size={Math.round(size * 0.5)}
        color={isOnDark ? colors.textOnDark : colors.text}
      />

      {count > 0 ? (
        <View
          pointerEvents="none"
          style={[
            styles.badge,
            { borderColor: isOnDark ? colors.navy : colors.surface },
          ]}
        >
          <Text
            variant="caption"
            align="center"
            color={colors.textOnDark}
            style={styles.badgeText}
          >
            {badgeLabel}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    base: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radii.circle,
    },
    bordered: {
      borderWidth: 1,
      borderColor: colors.border,
    },
    pressed: {
      opacity: 0.7,
    },
    badge: {
      position: 'absolute',
      top: -4,
      right: -4,
      minWidth: 18,
      height: 18,
      paddingHorizontal: 3,
      borderRadius: radii.pill,
      borderWidth: 2,
      backgroundColor: colors.danger,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badgeText: {
      fontFamily: fontFamily.semibold,
      fontSize: 10,
      lineHeight: 13,
    },
  })
