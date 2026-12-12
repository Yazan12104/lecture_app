import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Dimensions,
  Keyboard,
  Platform,
  TextInput,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

/** Space kept visible below the focused input (helper / error text). */
const DEFAULT_CLEARANCE = 56;
/** Never scroll the input closer than this to the top of the viewport. */
const TOP_MARGIN = 12;
/** Lets the keyboard spacer lay out before measuring. */
const SETTLE_MS = 80;

type KeyboardScrollContextValue = {
  /** Call when an input gains focus; `clearance` = px to keep visible below it. */
  onInputFocus: (clearance?: number) => void;
};

const KeyboardScrollContext = createContext<KeyboardScrollContextValue | null>(
  null
);

export const KeyboardScrollProvider = KeyboardScrollContext.Provider;

/**
 * For inputs: returns a function to call on focus, or `undefined` when the
 * input is not inside a keyboard-aware scroll view (then nothing happens).
 */
export function useKeyboardScrollOnFocus() {
  return useContext(KeyboardScrollContext)?.onInputFocus;
}

/**
 * Keeps the focused input visible above the on-screen keyboard.
 *
 * It does not rely on the OS resizing the window (edge-to-edge Android and iOS
 * never do): it adds a spacer as tall as the keyboard to the scroll content,
 * then scrolls so the focused input, plus `clearance` below it, sits above the
 * keyboard. If the OS did resize the window, the visible bottom is taken from
 * the scroll view itself, so the two never double-count.
 */
export function useKeyboardAwareScroll(enabled = true) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const offsetY = useRef(0);
  const keyboardTop = useRef<number | null>(null);
  const clearance = useRef(DEFAULT_CLEARANCE);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const revealFocused = useCallback(() => {
    const scroll = scrollRef.current;
    const input = TextInput.State.currentlyFocusedInput();
    const top = keyboardTop.current;
    if (!scroll || !input || top === null) return;

    scroll.measureInWindow((_x, scrollY, _width, scrollHeight) => {
      input.measureInWindow((_ix, inputY, _iw, inputHeight) => {
        const visibleTop = scrollY + TOP_MARGIN;
        const visibleBottom = Math.min(scrollY + scrollHeight, top);

        // How far the input (plus its clearance) pokes below the keyboard.
        let delta = inputY + inputHeight + clearance.current - visibleBottom;

        if (delta > 0) {
          // Scroll down, but never push the input itself off the top.
          delta = Math.min(delta, inputY - visibleTop);
        } else if (inputY >= visibleTop) {
          return; // Already comfortably visible.
        } else {
          delta = inputY - visibleTop; // Input is above the viewport: scroll up.
        }

        if (Math.abs(delta) < 1) return;
        scroll.scrollTo({
          y: Math.max(0, offsetY.current + delta),
          animated: true,
        });
      });
    });
  }, []);

  const schedule = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(revealFocused, SETTLE_MS);
  }, [revealFocused]);

  useEffect(() => {
    if (!enabled) return;

    const ios = Platform.OS === 'ios';

    const show = Keyboard.addListener(
      ios ? 'keyboardWillShow' : 'keyboardDidShow',
      ({ endCoordinates }) => {
        const { height, screenY } = endCoordinates;
        keyboardTop.current =
          Number.isFinite(screenY) && screenY > 0
            ? screenY
            : Dimensions.get('window').height - height;
        setKeyboardHeight(height);
        schedule();
      }
    );

    const hide = Keyboard.addListener(
      ios ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        keyboardTop.current = null;
        setKeyboardHeight(0);
      }
    );

    return () => {
      show.remove();
      hide.remove();
      if (timer.current) clearTimeout(timer.current);
    };
  }, [enabled, schedule]);

  const onInputFocus = useCallback(
    (extraClearance?: number) => {
      clearance.current = extraClearance ?? DEFAULT_CLEARANCE;
      // Keyboard already open (moving between fields): no show event will
      // follow, so reveal now. Otherwise the show event does it.
      if (keyboardTop.current !== null) schedule();
    },
    [schedule]
  );

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    offsetY.current = event.nativeEvent.contentOffset.y;
  }, []);

  const context = useMemo(() => ({ onInputFocus }), [onInputFocus]);

  return { scrollRef, onScroll, keyboardHeight, context };
}
