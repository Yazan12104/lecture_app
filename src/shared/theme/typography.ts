import type { TextStyle } from 'react-native';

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
 * Colours live in `Text`, which maps each variant to a palette token, so the
 * same style works in both themes.
 */
export const textStyles = {
  display: {
    fontFamily: fontFamily.bold,
    fontSize: 28,
    lineHeight: 42,
  },
  title: {
    fontFamily: fontFamily.bold,
    fontSize: 22,
    lineHeight: 34,
  },
  headline: {
    fontFamily: fontFamily.semibold,
    fontSize: 19,
    lineHeight: 30,
  },
  subtitle: {
    fontFamily: fontFamily.semibold,
    fontSize: 16,
    lineHeight: 26,
  },
  body: {
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 24,
  },
  bodyStrong: {
    fontFamily: fontFamily.semibold,
    fontSize: 15,
    lineHeight: 24,
  },
  label: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    lineHeight: 22,
  },
  button: {
    fontFamily: fontFamily.semibold,
    fontSize: 15,
    lineHeight: 22,
  },
  caption: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 20,
  },
  tab: {
    fontFamily: fontFamily.semibold,
    fontSize: 11,
    lineHeight: 16,
  },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof textStyles;
