import { Ionicons } from "@expo/vector-icons";
import { Image, StyleSheet, View } from "react-native";

import type { AuthStackScreenProps } from "@/navigation/types";
import { Button, Screen, Text } from "@/shared/components";
import { commonCopy } from "@/shared/copy";
import { colors, gutter, spacing } from "@/shared/theme";

import { BrandMark } from "../components/BrandMark";
import { authCopy } from "../copy";

const scepter = require("../../../../assets/scepter.png");

export function WelcomeScreen({ navigation }: AuthStackScreenProps<"Welcome">) {
  const copy = authCopy.welcome;

  return (
    <Screen
      scroll
      edges={["top", "bottom"]}
      style={styles.screen}
      contentStyle={styles.content}
    >
      <View pointerEvents="none" style={styles.glowTop} />
      <View pointerEvents="none" style={styles.glowBottom} />

      <View style={styles.hero}>
        <View style={styles.brandRow}>
          <BrandMark size={32} accessibilityLabel={authCopy.brandMark} />
          <Text variant="label" color={colors.textOnDarkMuted}>
            {commonCopy.appName}
          </Text>
        </View>

        <View style={styles.artwork}>
          <View style={styles.ringOuter} />
          <View style={styles.ringInner} />
          <Image
            source={scepter}
            resizeMode="contain"
            accessible
            accessibilityRole="image"
            accessibilityLabel={authCopy.brandMark}
            style={styles.artworkImage}
          />
        </View>

        <View style={styles.heading}>
          <Text variant="display" color={colors.textOnDark} align="center">
            {copy.title}
          </Text>
          <Text variant="body" color={colors.textOnDarkMuted} align="center">
            {copy.body}
          </Text>
        </View>

        <View style={styles.features}>
          {copy.features.map((feature) => (
            <View key={feature} style={styles.feature}>
              <View style={styles.featureIcon}>
                <Ionicons name="checkmark" size={14} color={colors.primary} />
              </View>
              <View style={styles.featureTextContainer}>
                <Text
                  variant="label"
                  color={colors.textOnDark}
                  style={styles.featureText}
                >
                  {feature}
                </Text>
              </View>
            </View>
          ))}
        </View>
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
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.navy,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: gutter,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    justifyContent: "space-between",
  },
  glowTop: {
    position: "absolute",
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: colors.primary,
    opacity: 0.16,
    top: -170,
    end: -120,
  },
  glowBottom: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: colors.primary,
    opacity: 0.1,
    bottom: -90,
    start: -110,
  },
  hero: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    gap: spacing.lg,
  },
  brandRow: {
    direction: "rtl",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  artwork: {
    width: 156,
    height: 156,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.sm,
  },
  ringOuter: {
    position: "absolute",
    width: 156,
    height: 156,
    borderRadius: 78,
    borderWidth: 1,
    borderColor: colors.onDarkBorder,
  },
  ringInner: {
    position: "absolute",
    width: 128,
    height: 128,
    borderRadius: 64,
    backgroundColor: colors.onDarkSurface,
    borderWidth: 1,
    borderColor: colors.onDarkBorder,
  },
  artworkImage: {
    width: 112,
    height: 112,
  },
  heading: {
    alignItems: "center",
    gap: spacing.sm,
  },
  features: {
    gap: spacing.xs,
  },
  feature: {
    direction: "rtl",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  featureIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.onDarkSurface,
    borderWidth: 1,
    borderColor: colors.onDarkBorder,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureText: {
    width: "100%",
    textAlign: "left",
  },
  footer: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
});
