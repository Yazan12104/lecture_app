import type { TextStyle } from 'react-native';

import { colors } from './colors';

/**
 * IBM Plex Sans Arabic — the only font family in v1 (D9).
 * Each weight is a separate file; `fontWeight` is not used with custom fonts
 * because Android would synthesise the weight instead of loading the real one.
 */
export const fontFamily = {
  regular: 'IBMPlexSansArabic_400Regular',
  medium: 'IBMPlexSansArabic_500Medium',
  semibold: 'IBMPlexSansArabic_600SemiBold',
  bold: 'IBMPlexSansArabic_700Bold',
} as const;

export type FontWeightToken = keyof typeof fontFamily;

export const fontSizes = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  display: 30,
} as const;

/**
 * Arabic needs a taller line box than Latin; these ratios are ~1.5–1.7.
 * Every variant sets the family, so a `<Text>` never falls back to the system font.
 */
export const textStyles = {
  display: {
    fontFamily: fontFamily.bold,
    fontSize: 32,
    lineHeight: 46,
    color: colors.text,
  },
  title: {
    fontFamily: fontFamily.bold,
    fontSize: 26,
    lineHeight: 38,
    color: colors.text,
  },
  headline: {
    fontFamily: fontFamily.semibold,
    fontSize: 22,
    lineHeight: 34,
    color: colors.text,
  },
  subtitle: {
    fontFamily: fontFamily.semibold,
    fontSize: 18,
    lineHeight: 30,
    color: colors.text,
  },
  body: {
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 28,
    color: colors.text,
  },
  bodyStrong: {
    fontFamily: fontFamily.semibold,
    fontSize: 16,
    lineHeight: 28,
    color: colors.text,
  },
  label: {
    fontFamily: fontFamily.medium,
    fontSize: 15,
    lineHeight: 24,
    color: colors.text,
  },
  button: {
    fontFamily: fontFamily.semibold,
    fontSize: 16,
    lineHeight: 24,
    color: colors.textOnDark,
  },
  caption: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 22,
    color: colors.textMuted,
  },
  tab: {
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof textStyles;
