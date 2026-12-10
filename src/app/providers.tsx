import { focusManager } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { useFonts } from 'expo-font';
import { useEffect, type ReactNode } from 'react';
import { ActivityIndicator, AppState, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { configureApiAuth, queryClient } from '@/shared/api';
import { persistOptions } from '@/shared/api/persister';
import {
  clearSession,
  getToken,
  hydrateSession,
} from '@/shared/store/session';
import { colors } from '@/shared/theme';

import { appFonts } from './fonts';

type ProvidersProps = {
  children: ReactNode;
};

export function Providers({ children }: ProvidersProps) {
  const [fontsLoaded, fontError] = useFonts(appFonts);

  useEffect(() => {
    configureApiAuth({
      token: getToken,
      unauthorized: () => {
        void clearSession();
      },
    });

    void hydrateSession();

    // React Native has no window focus event; map AppState to React Query's
    // focus manager so `refetchOnWindowFocus` works when the app resumes.
    focusManager.setEventListener((handleFocus) => {
      const subscription = AppState.addEventListener('change', (state) => {
        handleFocus(state === 'active');
      });

      return () => subscription.remove();
    });
  }, []);

  // Keep the splash coloured while the Arabic font files load.
  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={persistOptions}
      >
        {children}
      </PersistQueryClientProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
