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
  xs: 11,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 19,
  xxl: 22,
  display: 28,
} as const;

/**
 * Arabic needs a taller line box than Latin; these ratios are ~1.5–1.67.
 * Every variant sets the family, so a `<Text>` never falls back to the system font.
 */
export const textStyles = {
  display: {
    fontFamily: fontFamily.bold,
    fontSize: 28,
    lineHeight: 42,
    color: colors.text,
  },
  title: {
    fontFamily: fontFamily.bold,
    fontSize: 22,
    lineHeight: 34,
    color: colors.text,
  },
  headline: {
    fontFamily: fontFamily.semibold,
    fontSize: 19,
    lineHeight: 30,
    color: colors.text,
  },
  subtitle: {
    fontFamily: fontFamily.semibold,
    fontSize: 16,
    lineHeight: 26,
    color: colors.text,
  },
  body: {
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 24,
    color: colors.text,
  },
  bodyStrong: {
    fontFamily: fontFamily.semibold,
    fontSize: 15,
    lineHeight: 24,
    color: colors.text,
  },
  label: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    lineHeight: 22,
    color: colors.text,
  },
  button: {
    fontFamily: fontFamily.semibold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textOnDark,
  },
  caption: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 20,
    color: colors.textMuted,
  },
  tab: {
    fontFamily: fontFamily.semibold,
    fontSize: 11,
    lineHeight: 16,
    color: colors.textMuted,
  },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof textStyles;
