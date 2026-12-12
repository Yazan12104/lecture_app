/**
 * B0 palette — navy + lavender, light theme only (D9, v1 ships Arabic light).
 * Names are semantic: use these tokens, never raw hex codes in screens.
 */
export const colors = {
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

  // Glow: vibrant light tones for halos and orbs. They stay in the palette's
  // blue-violet family (periwinkle is the brand lavender turned up), each one
  // a distinct step away from the next so neighbouring figures read as different.
  glowPeriwinkle: '#7F86FF',
  glowAzure: '#3FA9FF',
  glowViolet: '#B26BFF',
  glowCyan: '#35D0EE',
  glowOrchid: '#E27BFF',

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

export type ColorToken = keyof typeof colors;
