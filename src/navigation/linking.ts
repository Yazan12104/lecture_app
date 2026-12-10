import type { LinkingOptions } from '@react-navigation/native';
import * as Linking from 'expo-linking';

import type { RootStackParamList } from './types';

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [Linking.createURL('/'), 'psyapp://'],
  config: {
    screens: {
      Auth: {
        screens: {
          ResetPassword: 'reset',
        },
      },
      Main: {
        screens: {
          HomeTab: {
            screens: { Home: 'home' },
          },
          BrowseTab: {
            screens: { Years: 'browse' },
          },
          PackagesTab: 'packages',
          OrdersTab: {
            screens: { Orders: 'orders' },
          },
          ProfileTab: {
            screens: { Profile: 'profile' },
          },
        },
      },
      SubjectDetail: 'subject/:subjectId',
      Notifications: 'notifications',
      PackageDetail: 'package/:packageId',
      OrderDetail: 'order/:orderId',
    },
  },
};
