import { Image, type ImageSourcePropType } from 'react-native';

import { resolveImage } from './resolveImage';

/**
 * Starts loading images now so they are cached when a screen needs them.
 * In development the bundled images are served by Metro over the network,
 * which is what makes them appear late; this moves that wait to app start.
 * Failures are ignored: it is only a head start.
 */
export function preloadImages(sources: readonly ImageSourcePropType[]) {
  sources.forEach((source) => {
    const uri = resolveImage(source)?.uri;
    if (uri) void Image.prefetch(uri).catch(() => undefined);
  });
}
