import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  SemestersScreen,
  SubjectsListScreen,
  YearsScreen,
} from '@/features/catalog';
import { useThemeColors } from '@/shared/theme';

import type { BrowseStackParamList } from '../types';

const Stack = createNativeStackNavigator<BrowseStackParamList>();

export function BrowseStack() {
  const colors = useThemeColors();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.navy },
        headerTintColor: colors.textOnDark,
        headerTitleStyle: { color: colors.textOnDark },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="Years"
        component={YearsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Semesters"
        component={SemestersScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SubjectsList"
        component={SubjectsListScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
