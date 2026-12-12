import type { BoxShadowValue } from 'react-native';

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);
const smoothstep = (t: number) => t * t * (3 - 2 * t);

/** `#RRGGBB` + alpha (0-1) -> `rgba(...)`. Theme colours are all 6-digit hex. */
export function withAlpha(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Number(clamp01(alpha).toFixed(3))})`;
}

/** Mixes a `#RRGGBB` colour toward white (0 = unchanged, 1 = white). */
export function lighten(hex: string, amount: number): string {
  const value = hex.replace('#', '');
  const mix = (offset: number) => {
    const channel = parseInt(value.slice(offset, offset + 2), 16);
    return Math.round(channel + (255 - channel) * clamp01(amount));
  };
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(mix(0))}${toHex(mix(2))}${toHex(mix(4))}`;
}

/**
 * A glow with no edge and no visible steps: `color` at the centre, falling off
 * like a Gaussian (the curve phone wallpapers and blur effects use) to exactly
 * nothing at the rim. Many closely spaced stops keep each step too small to
 * see; a handful of stops makes rings. Use as `backgroundImage` on a square
 * view with a matching `borderRadius`. `peak` is the opacity at the centre.
 */
export function radialGlow(
  color: string,
  peak = 0.8,
  { steps = 18, sharpness = 3.6 }: { steps?: number; sharpness?: number } = {},
): string {
  const tail = Math.exp(-sharpness);

  const stops = Array.from({ length: steps + 1 }, (_, index) => {
    const t = index / steps;
    const falloff = (Math.exp(-sharpness * t * t) - tail) / (1 - tail);
    return `${withAlpha(color, peak * falloff)} ${Number((t * 100).toFixed(1))}%`;
  });

  return `radial-gradient(circle closest-side, ${stops.join(', ')})`;
}

/**
 * Darkens the top and bottom edges of a surface and leaves the middle alone,
 * with eased stops so there is no visible band. Gives a backdrop depth.
 */
export function verticalVignette(
  color: string,
  { top, bottom }: { top: number; bottom: number },
  steps = 8,
): string {
  const stops: string[] = [];

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    stops.push(`${withAlpha(color, top * (1 - smoothstep(t)))} ${Number((t * 40).toFixed(1))}%`);
  }
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    stops.push(`${withAlpha(color, bottom * smoothstep(t))} ${Number((60 + t * 40).toFixed(1))}%`);
  }

  return `linear-gradient(to bottom, ${stops.join(', ')})`;
}

/**
 * `color` at `peak` opacity along the top edge, easing out to nothing at the
 * bottom (smoothstep, so it starts flat and ends without a visible edge).
 * Use as `backgroundImage` on a short strip pinned to the top of the screen.
 */
export function topFade(color: string, peak: number, steps = 10): string {
  const stops = Array.from({ length: steps + 1 }, (_, index) => {
    const t = index / steps;
    return `${withAlpha(color, peak * (1 - smoothstep(t)))} ${Number((t * 100).toFixed(1))}%`;
  });

  return `linear-gradient(to bottom, ${stops.join(', ')})`;
}

export type SunHaze = {
  /** Soft halo, drawn outside the circle. */
  glow: BoxShadowValue[];
  /** Fill for the "light source" circle that sits behind the photo. */
  core: string;
};

/**
 * The "figure radiates light" look, for a round photo of `size` dp: a tinted
 * circle behind it with a bright rim, and five stacked shadows from tight and
 * bright to wide and faint, so the light fades out gradually instead of
 * stopping at a drop-shadow edge. Everything scales with `size`, so the same
 * call suits a 90 dp avatar and a 300 dp hero.
 *
 * Put both on a circle of the photo's size, behind the photo:
 *   <View style={{ borderRadius: size / 2, backgroundColor: haze.core, boxShadow: haze.glow }} />
 *
 * `boxShadow` needs the New Architecture (RN 0.76+) and Android 9+. Older
 * Android versions simply skip the halo.
 */
export function sunHaze(color: string, size: number, intensity = 1): SunHaze {
  const layer = (blur: number, spread: number, alpha: number): BoxShadowValue => ({
    offsetX: 0,
    offsetY: 0,
    blurRadius: Math.round(size * blur),
    spreadDistance: Math.round(size * spread),
    color: withAlpha(color, alpha * intensity),
  });

  return {
    glow: [
      layer(0.08, 0.015, 0.65),
      layer(0.16, 0.04, 0.5),
      layer(0.3, 0.09, 0.36),
      layer(0.5, 0.16, 0.24),
      layer(0.8, 0.28, 0.14),
    ],
    core: withAlpha(color, 0.26 * intensity),
  };
}
