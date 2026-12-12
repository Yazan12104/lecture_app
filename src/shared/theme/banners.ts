import type { ImageSourcePropType } from 'react-native';

export type Banner = {
  source: ImageSourcePropType;
  /**
   * Which side the figure is on. The art alternates on purpose, and the header
   * puts its title and bell on the open side: figure on the left -> text on
   * the right (the usual Arabic layout), figure on the right -> text on the left.
   */
  figure: 'left' | 'right';
};

/**
 * One banner per tab, in tab order. These are the optimized copies (about
 * 65 KB each); the originals stay in assets/banners. Regenerate with
 * `python scripts/optimize_banners.py` after changing an original.
 */
export const banners = {
  home: { source: require('../../../assets/banners/optimized/banner1.webp'), figure: 'left' },
  browse: { source: require('../../../assets/banners/optimized/banner2.webp'), figure: 'right' },
  packages: { source: require('../../../assets/banners/optimized/banner3.webp'), figure: 'left' },
  orders: { source: require('../../../assets/banners/optimized/banner4.webp'), figure: 'right' },
  profile: { source: require('../../../assets/banners/optimized/banner5.webp'), figure: 'left' },
} satisfies Record<string, Banner>;

export type BannerKey = keyof typeof banners;
