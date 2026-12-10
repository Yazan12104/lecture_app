import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { PendingApprovalScreen } from '@/features/auth';
import {
  ContentListScreen,
  SearchScreen,
  SubjectDetailScreen,
} from '@/features/catalog';
import { MySubjectsScreen } from '@/features/library';
import { DesignSystemScreen } from '@/features/dev';
import { NotificationsScreen } from '@/features/notifications';
import {
  ChangePasswordScreen,
  EditProfileScreen,
  SettingsScreen,
  SupportScreen,
} from '@/features/profile';
import {
  OrderDetailScreen,
  OrderSubmittedScreen,
  PackageDetailScreen,
  PaymentInstructionsScreen,
  SubmitTransactionScreen,
  UnlockSubjectScreen,
} from '@/features/purchase';
import { screenTitles } from '@/shared/copy';
import { useSession, useSessionHydrated } from '@/shared/store/session';
import { colors } from '@/shared/theme';

import { AuthStack } from './AuthStack';
import { ContentViewerRoute } from './ContentViewerRoute';
import { DevRouteMap } from './DevRouteMap';
import { MainTabs } from './MainTabs';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const session = useSession();
  const hydrated = useSessionHydrated();

  if (!hydrated) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const isAuthenticated = session !== null;
  const isPending = session !== null && !session.user.is_verified;

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.navy },
        headerTintColor: colors.textOnDark,
        headerTitleStyle: { color: colors.textOnDark },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      {!isAuthenticated ? (
        <Stack.Screen
          name="Auth"
          component={AuthStack}
          options={{ headerShown: false }}
        />
      ) : isPending ? (
        <Stack.Screen
          name="PendingApproval"
          component={PendingApprovalScreen}
          options={{ headerShown: false }}
        />
      ) : (
        <>
          <Stack.Screen
            name="Main"
            component={MainTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="SubjectDetail"
            component={SubjectDetailScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ContentList"
            component={ContentListScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ContentViewer"
            component={ContentViewerRoute}
            options={{ headerShown: false, title: screenTitles.main.reader }}
          />
          <Stack.Screen
            name="Search"
            component={SearchScreen}
            options={{ presentation: 'modal', title: screenTitles.main.search }}
          />
          <Stack.Screen
            name="Notifications"
            component={NotificationsScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="PackageDetail"
            component={PackageDetailScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="UnlockSubject"
            component={UnlockSubjectScreen}
            options={{ presentation: 'modal', title: screenTitles.main.unlockSubject }}
          />
          <Stack.Screen
            name="PaymentInstructions"
            component={PaymentInstructionsScreen}
            options={{ title: screenTitles.main.payment }}
          />
          <Stack.Screen
            name="SubmitTransaction"
            component={SubmitTransactionScreen}
            options={{ title: screenTitles.main.submitTransaction }}
          />
          <Stack.Screen
            name="OrderSubmitted"
            component={OrderSubmittedScreen}
            options={{ title: screenTitles.main.orderSubmitted }}
          />
          <Stack.Screen
            name="OrderDetail"
            component={OrderDetailScreen}
            options={{ title: screenTitles.main.order }}
          />
          <Stack.Screen
            name="MySubjects"
            component={MySubjectsScreen}
            options={{ title: screenTitles.main.mySubjects }}
          />
          <Stack.Screen
            name="EditProfile"
            component={EditProfileScreen}
            options={{ title: screenTitles.main.editProfile }}
          />
          <Stack.Screen
            name="ChangePassword"
            component={ChangePasswordScreen}
            options={{ title: screenTitles.main.changePassword }}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{ title: screenTitles.main.settings }}
          />
          <Stack.Screen
            name="Support"
            component={SupportScreen}
            options={{ title: screenTitles.main.support }}
          />
        </>
      )}

      {__DEV__ ? (
        <>
          <Stack.Screen
            name="DevDesignSystem"
            component={DesignSystemScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="DevRouteMap"
            component={DevRouteMap}
            options={{ title: screenTitles.dev.routes }}
          />
        </>
      ) : null}
    </Stack.Navigator>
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
