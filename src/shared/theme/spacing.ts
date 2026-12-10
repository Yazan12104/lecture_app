export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  giant: 56,
} as const;

/** Screen side padding, kept separate so every screen aligns. */
export const gutter = spacing.lg;

/** Minimum touch target (B0.7). */
export const touchTarget = 44;
