import { useState } from "react";
import { Linking, StyleSheet, View } from "react-native";

import { Button, Card, IconChip, Screen, Text } from "@/shared/components";
import {
  SUPPORT_WHATSAPP_NUMBER,
  supportWhatsAppUrl,
} from "@/shared/config/support";
import {
  gutter,
  radii,
  spacing,
  useThemeColors,
  useThemedStyles,
  type ThemeColors,
} from "@/shared/theme";

import { profileCopy } from "../copy";

const supportCopy = profileCopy.support;

const WHATSAPP_URL = supportWhatsAppUrl();
const TELEGRAM_URL = "https://t.me/psychology123455";

export function SupportScreen() {
  const colors = useThemeColors();
  const { styles } = useThemedStyles(createStyles);
  const [error, setError] = useState("");

  const openLink = (url: string) => {
    setError("");
    Linking.openURL(url).catch(() => setError(supportCopy.openError));
  };

  return (
    <Screen scroll contentStyle={styles.content}>
      <Text variant="body" color={colors.textMuted}>
        {supportCopy.intro}
      </Text>

      <Card style={styles.card}>
        <View style={styles.channel}>
          <IconChip icon="logo-whatsapp" tone="success" size={46} />
          <View style={styles.channelTexts}>
            <Text variant="subtitle">{supportCopy.whatsapp.title}</Text>
            <Text variant="caption" color={colors.textMuted}>
              {supportCopy.whatsapp.subtitle}
            </Text>
          </View>
        </View>

        <View style={styles.numberBox}>
          <Text
            variant="bodyStrong"
            color={colors.primaryStrong}
            style={styles.number}
          >
            {SUPPORT_WHATSAPP_NUMBER}
          </Text>
        </View>

        <Button
          label={supportCopy.whatsapp.action}
          icon="logo-whatsapp"
          accessibilityHint={supportCopy.whatsapp.accessibilityHint}
          onPress={() => openLink(WHATSAPP_URL)}
          fullWidth
        />
      </Card>

      <Card style={styles.card}>
        <View style={styles.channel}>
          <IconChip icon="paper-plane-outline" tone="sky" size={46} />
          <View style={styles.channelTexts}>
            <Text variant="subtitle">{supportCopy.telegram.title}</Text>
            <Text variant="caption" color={colors.textMuted}>
              {supportCopy.telegram.subtitle}
            </Text>
          </View>
        </View>

        <Button
          label={supportCopy.telegram.action}
          icon="paper-plane-outline"
          variant="secondary"
          accessibilityHint={supportCopy.telegram.accessibilityHint}
          onPress={() => openLink(TELEGRAM_URL)}
          fullWidth
        />
      </Card>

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
    </Screen>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    content: {
      padding: gutter,
      paddingBottom: spacing.xxxl,
      gap: spacing.md,
    },
    card: {
      gap: spacing.md,
    },
    channel: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
    },
    channelTexts: {
      direction: "ltr",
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
      alignItems: "center",
    },
    number: {
      writingDirection: "ltr",
    },
  });
