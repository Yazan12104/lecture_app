import type { ImageSourcePropType } from 'react-native';

import { resolveImage } from '@/shared/utils';

/**
 * Height of the content area (below the status bar) a bannered header always
 * reserves. It is the natural height of the Home header (title, subtitle and
 * search bar), so every tab's banner has the same room to show the artwork.
 */
export const BANNER_BODY_HEIGHT = 136;

/** Total height of a bannered header: status bar + body, optionally stretched. */
export function bannerHeaderHeight(insetTop: number, stretch = 1) {
  return Math.round((insetTop + BANNER_BODY_HEIGHT) * stretch);
}

/**
 * 0 = keep the top of the art, 1 = keep the bottom. The heads sit in the upper
 * half of every banner, so when the header is shorter than the art it is the
 * bottom (shoulders) that gets cropped.
 */
const FOCUS_Y = 0.2;

export type Size = { width: number; height: number };

/**
 * Pixel-exact "cover": the size and offset of the image inside an area.
 * Computed instead of left to `resizeMode`, so the result is the same on every
 * platform and the preloader can render the very same size.
 */
export function bannerFit(source: ImageSourcePropType, area: Size) {
  const asset = resolveImage(source);

  // Not a bundled asset (no known pixel size): fill the area and let the
  // platform crop.
  if (!asset) {
    return { ...area, left: 0, top: 0 };
  }

  const scale = Math.max(area.width / asset.width, area.height / asset.height);

  const width = Math.round(asset.width * scale);
  const height = Math.round(asset.height * scale);

  return {
    width,
    height,
    left: Math.round((area.width - width) / 2),
    top: Math.round((area.height - height) * FOCUS_Y),
  };
}
