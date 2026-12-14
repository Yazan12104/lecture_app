import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/shared/components';
import {
  clearSession,
  setSession,
  useIsAuthenticated,
} from '@/shared/store/session';
import { radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';

import type { RootStackParamList } from './types';

type Nav = NavigationProp<RootStackParamList>;

type RouteItem = {
  label: string;
  detail: string;
  run: (nav: Nav) => void;
};

const tabRoutes: RouteItem[] = [
  {
    label: 'Home',
    detail: 'Main › HomeTab › Home',
    run: (nav) =>
      nav.navigate('Main', { screen: 'HomeTab', params: { screen: 'Home' } }),
  },
  {
    label: 'Years',
    detail: 'Main › BrowseTab › Years',
    run: (nav) =>
      nav.navigate('Main', { screen: 'BrowseTab', params: { screen: 'Years' } }),
  },
  {
    label: 'Semesters',
    detail: 'Main › BrowseTab › Semesters',
    run: (nav) =>
      nav.navigate('Main', {
        screen: 'BrowseTab',
        params: { screen: 'Semesters', params: { year: 1 } },
      }),
  },
  {
    label: 'SubjectsList',
    detail: 'Main › BrowseTab › SubjectsList',
    run: (nav) =>
      nav.navigate('Main', {
        screen: 'BrowseTab',
        params: {
          screen: 'SubjectsList',
          params: { year: 1, half: 1 },
        },
      }),
  },
  {
    label: 'Packages',
    detail: 'Main › PackagesTab',
    run: (nav) => nav.navigate('Main', { screen: 'PackagesTab' }),
  },
  {
    label: 'Orders',
    detail: 'Main › OrdersTab › Orders',
    run: (nav) =>
      nav.navigate('Main', {
        screen: 'OrdersTab',
        params: { screen: 'Orders' },
      }),
  },
  {
    label: 'Profile',
    detail: 'Main › ProfileTab › Profile',
    run: (nav) =>
      nav.navigate('Main', {
        screen: 'ProfileTab',
        params: { screen: 'Profile' },
      }),
  },
];

const rootRoutes: RouteItem[] = [
  {
    label: 'Design system (B0)',
    detail: 'components + RTL gallery',
    run: (nav) => nav.navigate('DevDesignSystem'),
  },
  {
    label: 'SubjectDetail',
    detail: 'subjectId: subject-1',
    run: (nav) => nav.navigate('SubjectDetail', { subjectId: 'subject-1' }),
  },
  {
    label: 'ContentList — Emergency Plans',
    detail: 'section: emergency_plans',
    run: (nav) =>
      nav.navigate('ContentList', {
        subjectId: 'subject-1',
        section: 'emergency_plans',
      }),
  },
  {
    label: 'ContentViewer — PDF',
    detail: 'type: emergency_plan',
    run: (nav) =>
      nav.navigate('ContentViewer', {
        contentId: 'content-1',
        type: 'emergency_plan',
      }),
  },
  {
    label: 'ContentViewer — Quiz',
    detail: 'type: past_exam',
    run: (nav) =>
      nav.navigate('ContentViewer', {
        contentId: 'content-2',
        type: 'past_exam',
      }),
  },
  {
    label: 'Search',
    detail: 'modal',
    run: (nav) => nav.navigate('Search'),
  },
  {
    label: 'Notifications',
    detail: 'global feed',
    run: (nav) => nav.navigate('Notifications'),
  },
  {
    label: 'UnlockSubject',
    detail: 'individual content',
    run: (nav) => nav.navigate('UnlockSubject', { tableName: 'past_exams', itemId: 'item-1' }),
  },
  {
    label: 'PaymentInstructions',
    detail: 'individual content',
    run: (nav) => nav.navigate('PaymentInstructions', { tableName: 'past_exams', itemId: 'item-1' }),
  },
  {
    label: 'SubmitTransaction',
    detail: 'individual content',
    run: (nav) => nav.navigate('SubmitTransaction', { tableName: 'past_exams', itemId: 'item-1' }),
  },
  {
    label: 'OrderSubmitted',
    detail: 'paymentId: payment-1',
    run: (nav) => nav.navigate('OrderSubmitted', { paymentId: 'payment-1' }),
  },
  {
    label: 'OrderDetail',
    detail: 'paymentId: payment-1',
    run: (nav) => nav.navigate('OrderDetail', { paymentId: 'payment-1' }),
  },
  {
    label: 'MySubjects',
    detail: 'library',
    run: (nav) => nav.navigate('MySubjects'),
  },
  {
    label: 'EditProfile',
    detail: 'profile',
    run: (nav) => nav.navigate('EditProfile'),
  },
  {
    label: 'ChangePassword',
    detail: 'profile',
    run: (nav) => nav.navigate('ChangePassword'),
  },
  {
    label: 'Settings',
    detail: 'profile',
    run: (nav) => nav.navigate('Settings'),
  },
  {
    label: 'Support',
    detail: 'profile',
    run: (nav) => nav.navigate('Support'),
  },
];

const authRoutes: RouteItem[] = [
  {
    label: 'Welcome',
    detail: 'Auth › Welcome',
    run: (nav) => nav.navigate('Auth', { screen: 'Welcome' }),
  },
  {
    label: 'Login',
    detail: 'Auth › Login',
    run: (nav) => nav.navigate('Auth', { screen: 'Login' }),
  },
  {
    label: 'Register',
    detail: 'Auth › Register',
    run: (nav) => nav.navigate('Auth', { screen: 'Register' }),
  },
  {
    label: 'ForgotPassword',
    detail: 'Auth › ForgotPassword',
    run: (nav) => nav.navigate('Auth', { screen: 'ForgotPassword' }),
  },
  {
    label: 'ResetPassword',
    detail: 'Auth › ResetPassword (token: demo)',
    run: (nav) =>
      nav.navigate('Auth', {
        screen: 'ResetPassword',
        params: { token: 'demo-token' },
      }),
  },
];

export function DevRouteMap() {
  const { colors, styles } = useThemedStyles(createStyles);
  const navigation = useNavigation<Nav>();
  const isAuthenticated = useIsAuthenticated();
  const insets = useSafeAreaInsets();

  const switchMode = () => {
    const next = !isAuthenticated;

    if (next) {
      void setSession({
        token: 'dev-token',
        user: {
          id: 'dev-user',
          first_name: 'مستخدم',
          last_name: 'تجريبي',
          phone: '0000000000',
          role: 'user',
          is_verified: true,
        },
      });
    } else {
      void clearSession();
    }

    setTimeout(() => {
      if (next) {
        navigation.reset({
          index: 0,
          routes: [
            {
              name: 'Main',
              params: { screen: 'HomeTab', params: { screen: 'Home' } },
            },
          ],
        });
      } else {
        navigation.reset({
          index: 0,
          routes: [{ name: 'Auth', params: { screen: 'Welcome' } }],
        });
      }
    }, 0);
  };

  const routes = isAuthenticated ? [...tabRoutes, ...rootRoutes] : authRoutes;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 120 },
      ]}
    >
      <View style={styles.modeCard}>
        <Text variant="caption">Current mode</Text>
        <Text variant="title">
          {isAuthenticated ? 'Authenticated' : 'Unauthenticated'}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={switchMode}
          style={({ pressed }) => [
            styles.switchButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name={isAuthenticated ? 'log-out-outline' : 'log-in-outline'}
            size={18}
            color={colors.textOnDark}
          />
          <Text variant="subtitle" style={styles.switchLabel}>
            {isAuthenticated
              ? 'Switch to unauthenticated'
              : 'Switch to authenticated'}
          </Text>
        </Pressable>
      </View>

      <Text variant="caption" style={styles.sectionTitle}>
        {isAuthenticated
          ? `${routes.length} routes — tap to open`
          : `${routes.length} auth routes — tap to open`}
      </Text>

      {routes.map((route) => (
        <Pressable
          key={route.label}
          accessibilityRole="button"
          onPress={() => route.run(navigation)}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <View style={styles.rowText}>
            <Text variant="subtitle">{route.label}</Text>
            <Text variant="caption">{route.detail}</Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.textMuted}
          />
        </Pressable>
      ))}
    </ScrollView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      padding: spacing.lg,
      gap: spacing.sm,
    },
    modeCard: {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      padding: spacing.lg,
      gap: spacing.sm,
      marginBottom: spacing.md,
    },
    switchButton: {
      marginTop: spacing.sm,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      backgroundColor: colors.primary,
      borderRadius: radii.pill,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
    },
    switchLabel: {
      color: colors.textOnDark,
    },
    sectionTitle: {
      marginBottom: spacing.xs,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
    },
    rowText: {
      flex: 1,
      gap: 2,
    },
    pressed: {
      opacity: 0.7,
    },
  })
