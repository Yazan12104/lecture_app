/**
 * B0 palette — navy + lavender, with a light and a dark variant.
 *
 * Names are semantic: use these tokens, never raw hex codes in screens.
 * Screens must read the palette through `useTheme` / `useThemedStyles`
 * (see `ThemeProvider.tsx`) so switching the mode re-renders them.
 */

/**
 * Vibrant light tones for halos and orbs. They are shared by both modes:
 * glows sit behind photos, not on app surfaces, so they do not need to dim.
 */
export const glowTones = {
  periwinkle: '#7F86FF',
  azure: '#3FA9FF',
  violet: '#B26BFF',
  cyan: '#35D0EE',
  orchid: '#E27BFF',
} as const;

export const lightColors = {
  // Brand
  navy: '#16233F',
  navyDeep: '#101A30',
  navySoft: '#243356',
  primary: '#8B90E8',
  primaryPressed: '#767BE0',
  primaryStrong: '#5B60C0',
  primarySoft: '#EEF0FB',
  primaryBorder: '#D9DCF7',

  // Surfaces
  background: '#F6F7FC',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F2F9',
  surfaceSunken: '#E9ECF6',

  // Text
  text: '#1B2A4A',
  textMuted: '#6B7280',
  textSubtle: '#7B8397',
  textOnDark: '#FFFFFF',
  textOnDarkMuted: '#B9C0D4',

  // Surfaces and lines on the navy brand background
  onDarkSurface: 'rgba(255, 255, 255, 0.08)',
  onDarkSurfaceStrong: 'rgba(255, 255, 255, 0.14)',
  onDarkBorder: 'rgba(255, 255, 255, 0.20)',

  // Lines
  border: '#E3E6F0',
  borderStrong: '#CBD2E4',

  // Feedback
  success: '#2FA36B',
  successStrong: '#1F7A4E',
  successSoft: '#E8F6EF',
  warning: '#F2A33C',
  warningStrong: '#9A6209',
  warningSoft: '#FDF3E3',
  danger: '#B23A3A',
  dangerPressed: '#9A2F2F',
  dangerStrong: '#8F2A2A',
  dangerSoft: '#FDECEC',
  info: '#4A86C8',
  infoStrong: '#2E6499',
  infoSoft: '#E9F2FB',

  // Subject / section accents
  accentMint: '#3FAE97',
  accentMintSoft: '#E3F6F2',
  accentSky: '#4F91CF',
  accentSkySoft: '#E7F1FA',
  accentPeach: '#D97E5C',
  accentPeachSoft: '#FBEDE7',
  accentLavender: '#8B90E8',
  accentLavenderSoft: '#EEF0FB',

  // Glow tones (kept here so existing call sites can read them off a palette)
  glowPeriwinkle: glowTones.periwinkle,
  glowAzure: glowTones.azure,
  glowViolet: glowTones.violet,
  glowCyan: glowTones.cyan,
  glowOrchid: glowTones.orchid,

  // Utility
  overlay: 'rgba(16, 26, 48, 0.45)',
  skeleton: '#E7EAF4',
  disabledBg: '#E9ECF6',
  disabledText: '#A6ADBE',
  focus: '#8B90E8',
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
} as const;

export type ThemeColors = { [Token in keyof typeof lightColors]: string };

export const darkColors: ThemeColors = {
  // Brand: the navy heroes stay recognisably brand navy, the lavender lifts.
  navy: '#16233F',
  navyDeep: '#0A1122',
  navySoft: '#243356',
  primary: '#8B90E8',
  primaryPressed: '#767BE0',
  primaryStrong: '#AEB2F5',
  primarySoft: '#232848',
  primaryBorder: '#3B4066',

  // Surfaces
  background: '#0B1220',
  surface: '#141C2E',
  surfaceMuted: '#1A2338',
  surfaceSunken: '#0E1628',

  // Text
  text: '#F2F4FB',
  textMuted: '#A3ABC0',
  textSubtle: '#8B93A7',
  textOnDark: '#FFFFFF',
  textOnDarkMuted: '#B9C0D4',

  // Surfaces and lines on the navy brand background
  onDarkSurface: 'rgba(255, 255, 255, 0.08)',
  onDarkSurfaceStrong: 'rgba(255, 255, 255, 0.16)',
  onDarkBorder: 'rgba(255, 255, 255, 0.22)',

  // Lines
  border: '#27324A',
  borderStrong: '#3A4763',

  // Feedback
  success: '#3DBB82',
  successStrong: '#6BD9A8',
  successSoft: '#12332A',
  warning: '#F2A33C',
  warningStrong: '#FFC46B',
  warningSoft: '#3A2A12',
  danger: '#C45151',
  dangerPressed: '#B04545',
  dangerStrong: '#FF9A9A',
  dangerSoft: '#3A1E22',
  info: '#5E9FE0',
  infoStrong: '#8FC3F5',
  infoSoft: '#14273D',

  // Subject / section accents
  accentMint: '#4CC2AA',
  accentMintSoft: '#12332E',
  accentSky: '#6BA9E8',
  accentSkySoft: '#14283C',
  accentPeach: '#E8956F',
  accentPeachSoft: '#3A241C',
  accentLavender: '#9DA1F0',
  accentLavenderSoft: '#232848',

  // Glow tones
  glowPeriwinkle: glowTones.periwinkle,
  glowAzure: glowTones.azure,
  glowViolet: glowTones.violet,
  glowCyan: glowTones.cyan,
  glowOrchid: glowTones.orchid,

  // Utility
  overlay: 'rgba(3, 7, 15, 0.65)',
  skeleton: '#1E2740',
  disabledBg: '#1B2438',
  disabledText: '#5F677C',
  focus: '#9A9EF0',
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

export type ColorToken = keyof ThemeColors;
