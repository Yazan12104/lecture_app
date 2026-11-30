import { I18nManager, Platform } from 'react-native';

/**
 * The app is Arabic-only (D9), so RTL is a constant rather than a device query.
 * On native, `I18nManager` flips row order and start/end padding automatically
 * once the app has reloaded after `forceRTL`.
 */
export const isRTL = true;

type WebDocument = {
  documentElement: {
    setAttribute: (name: string, value: string) => void;
  };
};

/**
 * Call once from the entry point, before the first render.
 * Web: sets `dir="rtl"` + `lang="ar"` on `<html>` so CSS flexbox mirrors.
 * Native: enables and forces RTL; the very first launch needs one reload.
 */
export function applyRtlDirection() {
  if (Platform.OS === 'web') {
    const doc = (globalThis as unknown as { document?: WebDocument }).document;
    doc?.documentElement.setAttribute('dir', 'rtl');
    doc?.documentElement.setAttribute('lang', 'ar');
    return;
  }

  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
}

export type Direction = 'forward' | 'back';

/**
 * Ionicons are glyphs and never mirror themselves. In RTL a "forward"
 * disclosure points left (`chevron-back`) and a back button points right.
 */
export const directionalIcon = {
  forward: 'chevron-back',
  back: 'chevron-forward',
} as const;

export function mirrored<T extends object>(style: T): T {
  return {
    ...style,
    transform: [{ scaleX: isRTL ? -1 : 1 }],
  };
}
