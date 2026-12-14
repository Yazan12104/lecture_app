import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import type { AuthStackScreenProps } from '@/navigation/types';
import {
  Button,
  Card,
  FocusedStatusBar,
  IconChip,
  Screen,
  Text,
} from '@/shared/components';
import { acknowledgeRejection } from '@/shared/store/rejection';
import { spacing, useTheme, useThemeColors } from '@/shared/theme';

import { authCopy } from '../copy';

/**
 * Shown when an admin rejected the registration. The server has already
 * revoked the token, so the student is signed out here. They can contact
 * support or start over with a new account (on a different phone number).
 */
export function AccountRejectedScreen({
  navigation,
}: AuthStackScreenProps<'AccountRejected'>) {
  const colors = useThemeColors();
  const { mode } = useTheme();
  const copy = authCopy.rejected;

  // Leaving this screen by any route (the button, Android back, a reset)
  // means the message was seen, so the next auth stack opens normally.
  useEffect(() => acknowledgeRejection, []);

  const contactSupport = () => {
    // TODO: open the support channel once it exists. Intentionally a no-op.
  };

  const createNewAccount = () => {
    // Welcome stays underneath so "back" from Register works as usual.
    navigation.reset({
      index: 1,
      routes: [{ name: 'Welcome' }, { name: 'Register' }],
    });
  };

  return (
    <Screen center padded>
      {/* A headerless screen: the app default (white icons) only fits the navy
          screens, so this one picks icons that match its background. */}
      <FocusedStatusBar
        barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
      />
      <Card style={styles.card}>
        <View style={styles.icon}>
          <IconChip icon="close-circle-outline" tone="danger" size={64} />
        </View>

        <Text variant="title" align="center">
          {copy.title}
        </Text>
        <Text variant="body" color={colors.textMuted} align="center">
          {copy.body}
        </Text>
        <Text variant="caption" color={colors.textSubtle} align="center">
          {copy.hint}
        </Text>

        <View style={styles.actions}>
          <Button
            label={copy.contactSupport}
            onPress={contactSupport}
            icon="headset-outline"
            fullWidth
          />
          <Button
            label={copy.register}
            onPress={createNewAccount}
            variant="secondary"
            icon="person-add-outline"
            fullWidth
          />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 480,
    alignItems: 'center',
    gap: spacing.sm,
  },
  icon: {
    marginBottom: spacing.sm,
  },
  actions: {
    alignSelf: 'stretch',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
});
