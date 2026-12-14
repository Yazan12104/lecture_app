import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Appearance } from 'react-native';

import { darkColors, lightColors, type ThemeColors } from './colors';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'student_theme_mode';

type ThemeContextValue = {
  mode: ThemeMode;
  colors: ThemeColors;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Native pieces (the keyboard, alerts, the Switch thumb style) follow the
 * system scheme, so keep it in sync with the in-app choice. Web and some
 * platforms do not implement it; the app palette still switches.
 */
function applyNativeScheme(mode: ThemeMode) {
  try {
    Appearance.setColorScheme(mode);
  } catch {
    // No native scheme API here — the app palette is enough.
  }
}

type ThemeProviderProps = {
  children: ReactNode;
};

/**
 * Holds the light/dark choice, restores it from the device on launch and
 * persists it on every change. Children are not rendered until the stored
 * preference has been read, so the first frame is already in the right mode.
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  const [mode, setModeState] = useState<ThemeMode>('light');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (!active) return;
        if (stored === 'light' || stored === 'dark') setModeState(stored);
      })
      .catch(() => {
        // Unavailable storage keeps the light default for this launch.
      })
      .finally(() => {
        if (active) setHydrated(true);
      });

    return () => {
      active = false;
    };
  }, []);

  // Mirrors the resolved mode onto the native scheme, including the first
  // launch when nothing is stored (the app default is light, whatever the
  // device uses).
  useEffect(() => {
    if (hydrated) applyNativeScheme(mode);
  }, [hydrated, mode]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {
      // The choice still applies for this session if persisting fails.
    });
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((current) => {
      const next = current === 'dark' ? 'light' : 'dark';
      AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {
        // The choice still applies for this session if persisting fails.
      });
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      colors: mode === 'dark' ? darkColors : lightColors,
      setMode,
      toggleMode,
    }),
    [mode, setMode, toggleMode],
  );

  if (!hydrated) return null;

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }

  return context;
}

/** Just the palette, for components that style inline and have no sheet. */
export function useThemeColors(): ThemeColors {
  return useTheme().colors;
}

/**
 * Builds a StyleSheet for the active palette and memoises it per mode:
 *
 *   const createStyles = (colors: ThemeColors) => StyleSheet.create({ ... });
 *   const { colors, styles } = useThemedStyles(createStyles);
 */
export function useThemedStyles<T>(
  factory: (colors: ThemeColors) => T,
): { colors: ThemeColors; styles: T } {
  const { colors } = useTheme();
  const styles = useMemo(() => factory(colors), [factory, colors]);

  return { colors, styles };
}
