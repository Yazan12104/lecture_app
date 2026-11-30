import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { commonCopy } from '@/shared/copy';
import { colors, fontFamily } from '@/shared/theme';
import { formatNumber } from '@/shared/utils';

import { Text } from './Text';

type PriceTagProps = {
  /** Minor units, per the backend contract. */
  amount: number;
  currency?: string;
  size?: 'sm' | 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
};

const sizes = {
  sm: { amount: 15, currency: 11 },
  md: { amount: 18, currency: 12 },
  lg: { amount: 24, currency: 13 },
} as const;

export function PriceTag({
  amount,
  currency = commonCopy.pricing.currency,
  size = 'md',
  style,
}: PriceTagProps) {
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
      accessibilityLabel={`${formatNumber(amount / 100)} ${currency}`}
    >
      <Text
        style={[
          styles.amount,
          { fontSize: sizes[size].amount, lineHeight: sizes[size].amount * 1.4 },
        ]}
      >
        {formatNumber(amount / 100)}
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

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  amount: {
    color: colors.navy,
    fontFamily: fontFamily.bold,
  },
  currency: {
    color: colors.textMuted,
  },
});
