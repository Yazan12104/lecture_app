import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import {
  fontFamily,
  textStyles,
  type FontWeightToken,
  type TextVariant,
} from '@/shared/theme';

type Align = 'start' | 'center' | 'end';

export type TextProps = RNTextProps & {
  variant?: TextVariant;
  weight?: FontWeightToken;
  color?: string;
  align?: Align;
};

/** Arabic-only: `start` is the right edge, `end` is the left edge. */
const aligment = {
  start: 'right',
  center: 'center',
  end: 'left',
} as const;

export function Text({
  variant = 'body',
  weight,
  color,
  align = 'start',
  style,
  maxFontSizeMultiplier = 1.4,
  ...rest
}: TextProps) {
  return (
    <RNText
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={[
        textStyles[variant],
        weight ? { fontFamily: fontFamily[weight] } : null,
        color ? { color } : null,
        { textAlign: aligment[align], writingDirection: 'rtl' },
        style,
      ]}
      {...rest}
    />
  );
}

export type { TextVariant };
