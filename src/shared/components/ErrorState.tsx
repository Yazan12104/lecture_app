import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { commonCopy } from '@/shared/copy';
import { radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';

import { Button } from './Button';
import { Text } from './Text';

type ErrorStateProps = {
  title?: string;
  body?: string;
  retryLabel?: string;
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
};

export function ErrorState({
  title = commonCopy.states.errorTitle,
  body = commonCopy.states.errorBody,
  retryLabel = commonCopy.actions.retry,
  onRetry,
  style,
}: ErrorStateProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  return (
    <View style={[styles.base, style]} accessibilityLiveRegion="polite">
      <View style={styles.iconWrap}>
        <Ionicons name="alert-circle-outline" size={30} color={colors.danger} />
      </View>
      <Text variant="subtitle" align="center">
        {title}
      </Text>
      <Text variant="body" color={colors.textMuted} align="center">
        {body}
      </Text>
      {onRetry ? (
        <Button
          label={retryLabel}
          onPress={onRetry}
          variant="secondary"
          size="sm"
          icon="refresh"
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
      backgroundColor: colors.dangerSoft,
      marginBottom: spacing.xs,
    },
    action: {
      marginTop: spacing.sm,
    },
  })
