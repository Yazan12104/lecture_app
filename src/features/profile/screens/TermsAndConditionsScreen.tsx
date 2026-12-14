import { StyleSheet, View } from "react-native";

import { Card, Screen, Text } from "@/shared/components";
import { gutter, spacing, useThemeColors } from "@/shared/theme";

import { profileCopy } from "../copy";

const terms = profileCopy.terms;

/**
 * Read-only terms. The stack header already shows the screen title; this
 * screen only holds the document, so it stays usable with large text and in
 * both themes.
 */
export function TermsAndConditionsScreen() {
  const colors = useThemeColors();

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.header}>
        <Text variant="caption" color={colors.textSubtle}>
          {terms.updated}
        </Text>
        <Text variant="body" color={colors.textMuted}>
          {terms.intro}
        </Text>
      </View>

      {terms.sections.map((section) => (
        <Card key={section.title} style={styles.card}>
          <Text variant="subtitle">{section.title}</Text>
          <Text variant="body" color={colors.textMuted}>
            {section.body}
          </Text>
        </Card>
      ))}

      <Text variant="caption" color={colors.textSubtle} align="center">
        {terms.acceptance}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    direction: "ltr",
    padding: gutter,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  header: {
    gap: spacing.sm,
  },
  card: {
    gap: spacing.sm,
  },
});
