import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  AccountRejectedScreen,
  ForgotPasswordScreen,
  LoginScreen,
  RegisterScreen,
  ResetPasswordScreen,
  WelcomeScreen,
} from '@/features/auth';
import { screenTitles } from '@/shared/copy';
import { useIsRejected } from '@/shared/store/rejection';
import { useThemeColors } from '@/shared/theme';

import type { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthStack() {
  const colors = useThemeColors();
  // A rejected student is dropped here by the API client, and the stack must
  // open on the explanation instead of the welcome page. (The login screen
  // navigates there itself when it is already on screen.)
  const rejected = useIsRejected();

  return (
    <Stack.Navigator
      initialRouteName={rejected ? 'AccountRejected' : 'Welcome'}
      screenOptions={{
        headerStyle: { backgroundColor: colors.navy },
        headerTintColor: colors.textOnDark,
        headerTitleStyle: { color: colors.textOnDark },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="Welcome"
        component={WelcomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: screenTitles.auth.login }}
      />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ title: screenTitles.auth.register }}
      />
      <Stack.Screen
        name="AccountRejected"
        component={AccountRejectedScreen}
        options={{ headerShown: false, gestureEnabled: false }}
      />
      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPasswordScreen}
        options={{ title: screenTitles.auth.forgotPassword }}
      />
      <Stack.Screen
        name="ResetPassword"
        component={ResetPasswordScreen}
        options={{ title: screenTitles.auth.resetPassword }}
      />
    </Stack.Navigator>
  );
}
