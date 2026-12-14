import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';

import { Chip } from './Chip';
import { Text } from './Text';

export type PreviewState = 'content' | 'loading' | 'empty' | 'error';

type DebugStateSwitchProps = {
  value: PreviewState;
  onChange: (state: PreviewState) => void;
  states?: PreviewState[];
  style?: StyleProp<ViewStyle>;
};

const labels: Record<PreviewState, string> = {
  content: 'محتوى',
  loading: 'تحميل',
  empty: 'فارغ',
  error: 'خطأ',
};

const allStates: PreviewState[] = ['content', 'loading', 'empty', 'error'];

/**
 * Dev-only state flipper so every screen's four branches are reviewable
 * without a backend. Renders nothing in production.
 */
export function DebugStateSwitch({
  value,
  onChange,
  states = allStates,
  style,
}: DebugStateSwitchProps) {
  const { styles } = useThemedStyles(createStyles);
  if (!__DEV__) return null;

  return (
    <View style={[styles.base, style]}>
      <Text variant="caption">معاينة الحالة</Text>
      <View style={styles.chips}>
        {states.map((state) => (
          <Chip
            key={state}
            label={labels[state]}
            selected={value === state}
            onPress={() => onChange(state)}
          />
        ))}
      </View>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    base: {
      gap: spacing.sm,
      padding: spacing.md,
      borderRadius: radii.lg,
      borderWidth: 1,
      borderColor: colors.primaryBorder,
      backgroundColor: colors.primarySoft,
    },
    chips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
  })
