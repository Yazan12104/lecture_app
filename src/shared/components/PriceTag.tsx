import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { commonCopy } from '@/shared/copy';
import { fontFamily, useThemedStyles, type ThemeColors } from '@/shared/theme';
import { formatNumber } from '@/shared/utils';

import { Text } from './Text';

type PriceTagProps = {
  /** Major currency units, per the backend contract. */
  amount: number;
  currency?: string;
  size?: 'sm' | 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
};

const sizes = {
  sm: { amount: 14, currency: 11 },
  md: { amount: 16, currency: 11 },
  lg: { amount: 21, currency: 12 },
} as const;

export function PriceTag({
  amount,
  currency = commonCopy.pricing.currency,
  size = 'md',
  style,
}: PriceTagProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  if (amount <= 0) {
    return (
      <Text variant="label" color={colors.successStrong} style={style}>
        {commonCopy.pricing.free}
      </Text>
    );
  }

  return (
    <View
      style={[styles.base, style]}
      accessibilityLabel={`${formatNumber(amount)} ${currency}`}
    >
      <Text
        style={[
          styles.amount,
          { fontSize: sizes[size].amount, lineHeight: sizes[size].amount * 1.4 },
        ]}
      >
        {formatNumber(amount)}
      </Text>
      <Text
        variant="caption"
        style={[styles.currency, { fontSize: sizes[size].currency }]}
      >
        {currency}
      </Text>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    base: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 4,
    },
    amount: {
      color: colors.text,
      fontFamily: fontFamily.bold,
    },
    currency: {
      color: colors.textMuted,
    },
  })
