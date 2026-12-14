import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { Text } from '@/shared/components';
import { radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';

import { authCopy } from '../copy';
import {
  evaluatePasswordRules,
  getPasswordStrength,
  type PasswordStrengthLevel,
} from '../password';

type PasswordFeedbackProps = {
  password: string;
  /** Show the checklist (the field has been touched). */
  visible: boolean;
};

const BAR_HEIGHT = 6;
// Fixed so the strength block can grow in without measuring. Sized for the
// label row + bar, with room for larger system fonts.
const METER_HEIGHT = 48;

const levelColors = (
  colors: ThemeColors,
): Record<PasswordStrengthLevel, string> => ({
  weak: colors.danger,
  fair: colors.warning,
  good: colors.info,
  strong: colors.success,
});

/**
 * Live checklist for the minimum rules. Once every rule passes, a strength
 * bar eases in underneath and then follows the password as it changes.
 */
export function PasswordFeedback({ password, visible }: PasswordFeedbackProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  const rules = useMemo(() => evaluatePasswordRules(password), [password]);
  const allPassed = rules.every((rule) => rule.passed);

  if (!visible) return null;

  return (
    <View style={styles.wrap}>
      <View
        style={styles.rules}
        accessibilityLabel={authCopy.password.rulesTitle}
        accessibilityLiveRegion="polite"
      >
        {rules.map((rule) => (
          <View
            key={rule.id}
            style={[styles.rule, rule.passed && styles.rulePassed]}
          >
            <Ionicons
              name={rule.passed ? 'checkmark-circle' : 'ellipse-outline'}
              size={14}
              color={rule.passed ? colors.success : colors.textSubtle}
            />
            <Text
              variant="caption"
              color={rule.passed ? colors.successStrong : colors.textMuted}
            >
              {rule.label}
            </Text>
          </View>
        ))}
      </View>

      <StrengthMeter password={password} active={allPassed} />
    </View>
  );
}

function StrengthMeter({
  password,
  active,
}: {
  password: string;
  active: boolean;
}) {
  const { colors, styles } = useThemedStyles(createStyles);
  const strength = useMemo(() => getPasswordStrength(password), [password]);

  // `reveal` opens/closes the whole block; `fill` is the bar itself (0 → 1).
  const [reveal] = useState(() => new Animated.Value(0));
  const [fill] = useState(() => new Animated.Value(0));
  const [lastLevel, setLastLevel] = useState(strength);

  // Keep showing the last real level while the block fades out, so the label
  // does not flash "weak" for an empty or too-short password.
  if (active && lastLevel.level !== strength.level) setLastLevel(strength);

  useEffect(() => {
    Animated.timing(reveal, {
      toValue: active ? 1 : 0,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [active, reveal]);

  useEffect(() => {
    if (!active) return;
    Animated.timing(fill, {
      toValue: strength.ratio,
      duration: 360,
      easing: Easing.out(Easing.cubic),
      // Width and colour are layout/style props, which the native driver
      // cannot animate.
      useNativeDriver: false,
    }).start();
  }, [active, fill, strength.ratio]);

  const palette = levelColors(colors);
  const barColor = fill.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [
      palette.weak,
      palette.weak,
      palette.fair,
      palette.good,
      palette.strong,
    ],
  });

  const shown = lastLevel.level;

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden={!active}
      importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
      style={{
        height: reveal.interpolate({
          inputRange: [0, 1],
          outputRange: [0, METER_HEIGHT],
        }),
        opacity: reveal,
        overflow: 'hidden',
      }}
    >
      <View
        style={styles.meter}
        accessibilityRole="progressbar"
        accessibilityLabel={authCopy.password.strengthLabel}
        accessibilityValue={{
          min: 0,
          max: 100,
          now: Math.round(lastLevel.ratio * 100),
          text: authCopy.password.strength[shown],
        }}
      >
        <View style={styles.meterHeader}>
          <Text variant="caption" color={colors.textMuted}>
            {authCopy.password.strengthLabel}
          </Text>
          <Text
            variant="caption"
            color={palette[shown]}
            weight="semibold"
          >
            {authCopy.password.strength[shown]}
          </Text>
        </View>

        <View style={styles.track}>
          <Animated.View
            style={[
              styles.fill,
              {
                backgroundColor: barColor,
                width: fill.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>

      </View>
    </Animated.View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    wrap: {
      gap: spacing.sm,
      marginTop: spacing.sm,
    },
    // Chips sit side by side and wrap, so the checklist takes one or two lines
    // instead of three and the strength bar stays above the keyboard.
    rules: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.xs + 2,
    },
    rule: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceMuted,
    },
    rulePassed: {
      backgroundColor: colors.successSoft,
    },
    meter: {
      gap: spacing.xs + 2,
    },
    meterHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    track: {
      width: '100%',
      height: BAR_HEIGHT,
      borderRadius: radii.pill,
      overflow: 'hidden',
      backgroundColor: colors.surfaceSunken,
    },
    fill: {
      height: BAR_HEIGHT,
      borderRadius: radii.pill,
    },
  })
