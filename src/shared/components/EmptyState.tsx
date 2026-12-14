import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { commonCopy } from '@/shared/copy';
import { radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';

import { BrandWatermark } from './BrandWatermark';
import { Button, type IoniconName } from './Button';
import { Text } from './Text';

type EmptyStateProps = {
  title?: string;
  body?: string;
  icon?: IoniconName;
  /** Replaces the icon with the university mark inside a navy medallion. */
  brand?: boolean;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
};

export function EmptyState({
  title = commonCopy.states.emptyTitle,
  body = commonCopy.states.emptyBody,
  icon = 'file-tray-outline',
  brand = false,
  actionLabel,
  onAction,
  style,
}: EmptyStateProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  return (
    <View style={[styles.base, style]}>
      {brand ? (
        <View style={styles.brandWrap}>
          <BrandWatermark size={76} opacity={1} />
        </View>
      ) : (
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={28} color={colors.primary} />
        </View>
      )}
      <Text variant="subtitle" align="center">
        {title}
      </Text>
      <Text variant="body" color={colors.textMuted} align="center">
        {body}
      </Text>
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant="secondary"
          size="sm"
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    base: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      paddingVertical: spacing.xxxl,
      paddingHorizontal: spacing.xxl,
    },
    iconWrap: {
      width: 64,
      height: 64,
      borderRadius: radii.circle,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primarySoft,
      marginBottom: spacing.xs,
    },
    brandWrap: {
      width: 88,
      height: 88,
      borderRadius: radii.circle,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.navy,
      marginBottom: spacing.sm,
    },
    action: {
      marginTop: spacing.sm,
    },
  })
