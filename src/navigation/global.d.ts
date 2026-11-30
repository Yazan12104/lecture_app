import type { RootStackParamList } from './types';

declare global {
  namespace ReactNavigation {
    // Declaration merging is the documented way to type the global navigator.
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}
