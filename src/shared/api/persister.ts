import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import type { PersistQueryClientOptions } from '@tanstack/react-query-persist-client';

import { CACHE_MAX_AGE_MS } from './queryClient';

/**
 * Only the public catalog is persisted. Payments, orders, profile data and
 * anything else user-specific stays in memory and is never written to disk.
 */
const PERSIST_KEY = 'psychology.catalog-cache';
const PERSIST_BUSTER = 'v1';

const persister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: PERSIST_KEY,
  throttleTime: 1000,
});

export const persistOptions: Omit<PersistQueryClientOptions, 'queryClient'> = {
  persister,
  maxAge: CACHE_MAX_AGE_MS,
  buster: PERSIST_BUSTER,
  dehydrateOptions: {
    shouldDehydrateQuery: (query) =>
      query.state.status === 'success' && query.queryKey[0] === 'catalog',
  },
};

/** Remove the persisted catalog when the user signs out or the token dies. */
export async function clearPersistedCache(): Promise<void> {
  try {
    await persister.removeClient();
  } catch {
    // Cache cleanup must never block sign-out.
  }
}
