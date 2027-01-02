import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { Button, IconChip, Text } from '@/shared/components';
import {
  SUPPORT_WHATSAPP_NUMBER,
  supportWhatsAppUrl,
} from '@/shared/config/support';
import {
  radii,
  spacing,
  useThemedStyles,
  type ThemeColors,
} from '@/shared/theme';

import { authCopy } from '../copy';
import { AuthForm } from '../components/AuthForm';

const copy = authCopy.forgot;

export function ForgotPasswordScreen() {
  const { colors, styles } = useThemedStyles(createStyles);
  const [error, setError] = useState('');

  const openWhatsApp = () => {
    setError('');
    Linking.openURL(supportWhatsAppUrl(copy.whatsappMessage)).catch(() =>
      setError(copy.openError)
    );
  };

  return (
    <AuthForm title={copy.title} body={copy.body}>
      <View style={styles.channel}>
        <IconChip icon="logo-whatsapp" tone="success" size={46} />
        <View style={styles.channelTexts}>
          <Text variant="subtitle">{copy.whatsappTitle}</Text>
          <Text variant="caption" color={colors.textMuted}>
            {copy.whatsappSubtitle}
          </Text>
        </View>
      </View>

      <View style={styles.numberBox}>
        <Text
          variant="bodyStrong"
          color={colors.primaryStrong}
          style={styles.number}
          selectable
        >
          {SUPPORT_WHATSAPP_NUMBER}
        </Text>
      </View>

      <Button
        label={copy.whatsappAction}
        icon="logo-whatsapp"
        accessibilityHint={copy.whatsappHint}
        onPress={openWhatsApp}
        fullWidth
      />

      {error ? (
        <Text
          variant="caption"
          color={colors.dangerStrong}
          align="center"
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      ) : null}
    </AuthForm>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    channel: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    channelTexts: {
      flex: 1,
      gap: spacing.xxs,
    },
    numberBox: {
      borderRadius: radii.md,
      borderWidth: 1,
      borderColor: colors.primaryBorder,
      backgroundColor: colors.primarySoft,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      alignItems: 'center',
    },
    number: {
      writingDirection: 'ltr',
    },
  });
