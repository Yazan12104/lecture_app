import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { commonCopy } from "@/shared/copy";
import { colors, gutter, spacing } from "@/shared/theme";
import { directionalIcon } from "@/shared/utils";

import { BrandWatermark } from "./BrandWatermark";
import { IconButton } from "./IconButton";
import { Text } from "./Text";

type HeaderProps = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: ReactNode;
  children?: ReactNode;
  tone?: "navy" | "surface";
  /** Adds the university watermark to navy headers. */
  brand?: boolean;
};

export function Header({
  title,
  subtitle,
  onBack,
  right,
  children,
  tone = "navy",
  brand = false,
}: HeaderProps) {
  const insets = useSafeAreaInsets();
  const isNavy = tone === "navy";

  return (
    <View
      style={[
        styles.base,
        isNavy ? styles.navy : styles.surface,
        { paddingTop: insets.top + spacing.sm },
      ]}
    >
      {brand && isNavy ? (
        <BrandWatermark size={220} opacity={0.1} style={styles.watermark} />
      ) : null}
      <View style={styles.row}>
        {onBack ? (
          <IconButton
            icon={directionalIcon.back}
            label={commonCopy.a11y.back}
            onPress={onBack}
            tone={isNavy ? "onDark" : "surface"}
          />
        ) : null}

        <View style={styles.texts}>
          <Text
            variant="title"
            color={isNavy ? colors.textOnDark : colors.text}
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              variant="caption"
              color={isNavy ? colors.textOnDarkMuted : colors.textMuted}
              numberOfLines={2}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>

        {right}
      </View>

      {children ? <View style={styles.children}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    position: "relative",
    overflow: "hidden",
    direction: "ltr",
    paddingHorizontal: gutter,
    paddingBottom: spacing.xxl,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  navy: {
    backgroundColor: colors.navy,
  },
  surface: {
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  watermark: {
    position: "absolute",
    start: 0,
    end: 0,
    bottom: -56,
    alignItems: "center",
  },
  row: {
    zIndex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  children: {
    zIndex: 1,
    marginTop: spacing.lg,
  },
});
