import { useState } from "react";
import { Animated, StyleSheet, View } from "react-native";

import type { AuthStackScreenProps } from "@/navigation/types";
import { Button, Screen, Text } from "@/shared/components";
import { commonCopy } from "@/shared/copy";
import { gutter, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';

import { BrandMark } from "../components/BrandMark";
import { WelcomeBackdrop } from "../components/WelcomeBackdrop";
import { WelcomeCarousel } from "../components/WelcomeCarousel";
import { authCopy } from "../copy";
import { welcomeSlides } from "../welcomeSlides";

const tones = welcomeSlides.map((slide) => slide.tone);

export function WelcomeScreen({ navigation }: AuthStackScreenProps<"Welcome">) {
  const { colors, styles } = useThemedStyles(createStyles);
  const copy = authCopy.welcome;

  // Shared by the carousel (which moves it) and the backdrop (which follows it).
  const [position] = useState(() => new Animated.Value(0));

  return (
    <View style={styles.root}>
      <WelcomeBackdrop position={position} tones={tones} />

      <Screen
        scroll
        edges={["top", "bottom"]}
        style={styles.screen}
        contentStyle={styles.content}
      >
        <View style={styles.brandRow}>
          <BrandMark size={32} accessibilityLabel={authCopy.brandMark} />
          <Text variant="label" color={colors.textOnDarkMuted}>
            {commonCopy.appName}
          </Text>
        </View>

        {/* Centred in the space between the brand row and the buttons, with
            extra room underneath so it sits a little above the middle. */}
        <View style={styles.stage}>
          <WelcomeCarousel position={position} slides={welcomeSlides} />
        </View>

        <View style={styles.footer}>
          <Button
            label={copy.start}
            onPress={() => navigation.navigate("Register")}
            fullWidth
            size="lg"
          />
          <Button
            label={copy.login}
            onPress={() => navigation.navigate("Login")}
            fullWidth
            size="lg"
            variant="onDark"
          />
        </View>
      </Screen>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.navyDeep,
    },
    screen: {
      backgroundColor: colors.transparent,
    },
    content: {
      flexGrow: 1,
      paddingTop: spacing.md,
      paddingBottom: spacing.xl,
      alignItems: "center",
    },
    stage: {
      flex: 1,
      justifyContent: "center",
      paddingBottom: spacing.giant,
    },
    brandRow: {
      direction: "rtl",
      width: "100%",
      maxWidth: 520,
      paddingHorizontal: gutter,
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
    },
    footer: {
      width: "100%",
      maxWidth: 520,
      paddingHorizontal: gutter,
      gap: spacing.sm,
      marginTop: spacing.lg,
    },
  })
