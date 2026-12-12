import { useIsFocused } from '@react-navigation/native';
import { StatusBar, type StatusBarProps } from 'react-native';

/**
 * A status bar style that applies only while this screen is the one on top.
 *
 * Plain `<StatusBar>` is not enough inside a stack: a screen stays mounted
 * underneath the next one, so its style would keep winning after you navigate
 * away. Render it for a screen whose top differs from the app default (see
 * `RootNavigator`).
 */
export function FocusedStatusBar(props: StatusBarProps) {
  return useIsFocused() ? <StatusBar {...props} /> : null;
}
