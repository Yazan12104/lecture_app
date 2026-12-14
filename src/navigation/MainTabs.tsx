import { Ionicons } from '@expo/vector-icons';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BannerPreloader } from '@/shared/components';
import { tabTitles } from '@/shared/copy';
import { useIsVerified } from '@/shared/store/session';
import { fontFamily, useThemeColors } from '@/shared/theme';
import { PendingTabScreen } from '@/shared/verification';

import { PackagesScreen } from '@/features/purchase';

import { HomeStack } from './stacks/HomeStack';
import { BrowseStack } from './stacks/BrowseStack';
import { OrdersStack } from './stacks/OrdersStack';
import { ProfileStack } from './stacks/ProfileStack';
import { createPagerTabNavigator } from './PagerTabNavigator';
import { TabPagerContext, useTabPager } from './tabPager';
import type { MainTabParamList } from './types';

const Tab = createPagerTabNavigator<MainTabParamList>();

// Stand-ins for the tabs that read the content API. Pending students see these
// (explanation + refresh) so no request is made until an admin approves them.
// Home does its own check, and Profile stays real so they can sign out.
function PendingBrowseTab() {
  return <PendingTabScreen variant="browse" />;
}

function PendingPackagesTab() {
  return <PendingTabScreen variant="packages" />;
}

function PendingOrdersTab() {
  return <PendingTabScreen variant="orders" />;
}

export function MainTabs() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const verified = useIsVerified();
  const { width } = useWindowDimensions();
  const pager = useTabPager(width);

  return (
    <TabPagerContext.Provider value={pager}>
    <Tab.Navigator
      // The pager view moves the tabs and handles the swipe: see PagerTabNavigator.
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryStrong,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 60 + insets.bottom,
          paddingTop: 6,
          paddingBottom: Math.max(insets.bottom + 4, 10),
        },
        tabBarLabelStyle: {
          fontFamily: fontFamily.semibold,
          fontSize: 11,
          lineHeight: 16,
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        options={{
          title: tabTitles.home,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="BrowseTab"
        component={verified ? BrowseStack : PendingBrowseTab}
        options={{
          title: tabTitles.browse,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'search' : 'search-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="PackagesTab"
        component={verified ? PackagesScreen : PendingPackagesTab}
        options={{
          title: tabTitles.packages,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'pricetags' : 'pricetags-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="OrdersTab"
        component={verified ? OrdersStack : PendingOrdersTab}
        options={{
          title: tabTitles.orders,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'receipt' : 'receipt-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileStack}
        options={{
          title: tabTitles.profile,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tab.Navigator>
    <BannerPreloader />
    </TabPagerContext.Provider>
  );
}
