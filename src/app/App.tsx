import {
  DefaultTheme,
  NavigationContainer,
  type Theme,
} from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { linking, navigationRef, RootNavigator } from '@/navigation';
import { colors } from '@/shared/theme';

import { DevMenu } from './DevMenu';
import { Providers } from './providers';

const navigationTheme: Theme = {
  ...DefaultTheme,
  dark: false,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.danger,
  },
};

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <Providers>
        {/* The status bar style follows the session: see `RootNavigator`. */}
        <NavigationContainer
          ref={navigationRef}
          linking={linking}
          theme={navigationTheme}
        >
          <View style={styles.root}>
            <RootNavigator />
            <DevMenu />
          </View>
        </NavigationContainer>
      </Providers>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
