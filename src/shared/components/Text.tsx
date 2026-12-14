import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import {
  fontFamily,
  textStyles,
  useThemeColors,
  type ColorToken,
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

/**
 * Default ink per variant, resolved against the active palette. `color` or the
 * `style` prop still override it where a screen needs a specific token.
 */
const defaultColor: Record<TextVariant, ColorToken> = {
  display: 'text',
  title: 'text',
  headline: 'text',
  subtitle: 'text',
  body: 'text',
  bodyStrong: 'text',
  label: 'text',
  button: 'textOnDark',
  caption: 'textMuted',
  tab: 'textMuted',
};

export function Text({
  variant = 'body',
  weight,
  color,
  align = 'start',
  style,
  maxFontSizeMultiplier = 1.4,
  ...rest
}: TextProps) {
  const colors = useThemeColors();

  return (
    <RNText
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={[
        textStyles[variant],
        { color: colors[defaultColor[variant]] },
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
