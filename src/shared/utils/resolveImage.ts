import { Image, type ImageSourcePropType } from 'react-native';

export type ResolvedImage = { uri: string; width: number; height: number };

/**
 * `Image.resolveAssetSource`, tolerant of platforms that lack it (react-native-web
 * does). Returns `undefined` when the source cannot be resolved, and callers
 * must cope: fall back to `resizeMode` or skip the optimisation.
 */
export function resolveImage(
  source: ImageSourcePropType,
): ResolvedImage | undefined {
  if (typeof Image.resolveAssetSource !== 'function') return undefined;

  const resolved = Image.resolveAssetSource(source);
  return resolved?.uri && resolved.width && resolved.height
    ? { uri: resolved.uri, width: resolved.width, height: resolved.height }
    : undefined;
}
