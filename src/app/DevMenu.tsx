import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { navigationRef } from '@/navigation';
import { shadows, useThemedStyles, type ThemeColors } from '@/shared/theme';

export function DevMenu() {
  const { colors, styles } = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();

  if (!__DEV__) return null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open dev route map"
      onPress={() => {
        if (!navigationRef.isReady()) return;
        if (navigationRef.getCurrentRoute()?.name === 'DevRouteMap') return;
        navigationRef.navigate('DevRouteMap');
      }}
      style={({ pressed }) => [
        styles.fab,
        { bottom: insets.bottom + 84 },
        pressed && styles.pressed,
      ]}
    >
      <Ionicons name="construct" size={20} color={colors.textOnDark} />
    </Pressable>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    fab: {
      position: 'absolute',
      // Arabic-only app: the FAB belongs on the physical left.
      left: 16,
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.navy,
      ...shadows.md,
    },
    pressed: {
      opacity: 0.75,
    },
  })
