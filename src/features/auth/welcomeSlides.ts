import type { ImageSourcePropType } from 'react-native';

import { colors } from '@/shared/theme';
import { preloadImages } from '@/shared/utils';

import { authCopy } from './copy';

export type WelcomeSlide = {
  id: string;
  /** Square photo with a radial transparent edge (see scripts/make_radial_photos.py). */
  photo: ImageSourcePropType;
  /** Colour of the light behind the figure and of this slide's background tint. */
  tone: string;
  title: string;
  caption: string;
};

const photos = [
  require('../../../assets/main/radial/hero1.webp'),
  require('../../../assets/main/radial/hero2.webp'),
  require('../../../assets/main/radial/hero3.webp'),
  require('../../../assets/main/radial/hero4.webp'),
  require('../../../assets/main/radial/hero5.webp'),
] as const;

// Vibrant light tones from the palette's blue-violet family, one step apart,
// so each figure glows differently but the set still belongs together.
const tones = [
  colors.glowPeriwinkle,
  colors.glowAzure,
  colors.glowViolet,
  colors.glowCyan,
  colors.glowOrchid,
] as const;

/** One app feature per photo, in the order of authCopy.welcome.slides. */
export const welcomeSlides: WelcomeSlide[] = authCopy.welcome.slides.map(
  (slide, index) => ({
    id: `slide-${index + 1}`,
    photo: photos[index],
    tone: tones[index],
    title: slide.title,
    caption: slide.caption,
  }),
);

/** Loads every hero photo ahead of the carousel reaching it. */
export function preloadWelcomeAssets() {
  preloadImages(photos);
}
