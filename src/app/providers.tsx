import { focusManager } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { useFonts } from 'expo-font';
import { useEffect, type ReactNode } from 'react';
import { ActivityIndicator, AppState, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { preloadWelcomeAssets } from '@/features/auth';
import { configureApiAuth, queryClient } from '@/shared/api';
import { persistOptions } from '@/shared/api/persister';
import { handleAccountRejected } from '@/shared/store/rejection';
import {
  clearSession,
  getToken,
  hydrateSession,
} from '@/shared/store/session';
import { banners, colors } from '@/shared/theme';
import { preloadImages } from '@/shared/utils';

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
      rejected: () => {
        void handleAccountRejected();
      },
    });

    void hydrateSession();

    // Head start on the images the first screens need (see preloadImages).
    preloadImages(Object.values(banners).map((banner) => banner.source));
    preloadWelcomeAssets();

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
