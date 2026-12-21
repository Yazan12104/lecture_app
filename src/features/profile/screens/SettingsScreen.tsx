import { StyleSheet, Switch, View } from 'react-native';

import { Card, IconChip, Screen, Text } from '@/shared/components';
import {
  gutter,
  spacing,
  useTheme,
  useThemedStyles,
  type ThemeColors,
} from '@/shared/theme';

import { profileCopy } from '../copy';

const settingsCopy = profileCopy.settings;

export function SettingsScreen() {
  const { mode, toggleMode } = useTheme();
  const { colors, styles } = useThemedStyles(createStyles);
  const isDark = mode === 'dark';

  return (
    <Screen scroll contentStyle={styles.content}>
      <Text variant="label" color={colors.textMuted}>
        {settingsCopy.sectionAppearance}
      </Text>

      <Card padded={false}>
        <View style={styles.row}>
          <IconChip icon="moon-outline" tone="primary" size={38} />

          <View style={styles.body}>
            <Text variant="bodyStrong">{settingsCopy.darkMode}</Text>
            <Text variant="caption" color={colors.textMuted}>
              {isDark ? settingsCopy.darkModeOn : settingsCopy.darkModeOff}
              {' · '}
              {settingsCopy.darkModeHint}
            </Text>
          </View>

          <Switch
            value={isDark}
            onValueChange={toggleMode}
            accessibilityLabel={settingsCopy.darkMode}
            trackColor={{ false: colors.borderStrong, true: colors.primary }}
            thumbColor={colors.white}
            ios_backgroundColor={colors.borderStrong}
          />
        </View>
      </Card>

      <Text
        variant="label"
        color={colors.textMuted}
        style={styles.sectionLabel}
      >
        {settingsCopy.sectionAbout}
      </Text>

      <Card padded={false}>
        <View style={styles.row}>
          <IconChip icon="information-circle-outline" tone="mint" size={38} />

          <View style={styles.body}>
            <Text variant="bodyStrong">{settingsCopy.appVersion}</Text>
            <Text variant="caption" color={colors.textMuted}>
              {settingsCopy.appVersionHint}
            </Text>
          </View>

          <Text variant="bodyStrong" color={colors.textMuted} style={styles.version}>
            {settingsCopy.appVersionValue}
          </Text>
        </View>
      </Card>
    </Screen>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    content: {
      padding: gutter,
      gap: spacing.sm,
    },
    sectionLabel: {
      marginTop: spacing.md,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.lg,
      backgroundColor: colors.surface,
    },
    body: {
      flex: 1,
      gap: spacing.xxs,
    },
    version: {
      writingDirection: 'ltr',
    },
  });
