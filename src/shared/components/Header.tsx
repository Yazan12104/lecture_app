import type { ReactNode } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { commonCopy } from "@/shared/copy";
import { gutter, spacing, type Banner, useThemedStyles, type ThemeColors } from '@/shared/theme';
import { directionalIcon } from "@/shared/utils";

import { bannerHeaderHeight } from "./bannerLayout";
import { BannerBackdrop } from "./BannerBackdrop";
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
  /** Artwork behind the header; replaces the watermark and makes the header taller. */
  banner?: Banner;
  /** Grows a bannered header by this factor (Home uses 1.04 to show its banner). */
  stretch?: number;
};

export function Header({
  title,
  subtitle,
  onBack,
  right,
  children,
  tone = "navy",
  brand = false,
  banner,
  stretch = 1,
}: HeaderProps) {
  const { colors, styles } = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const isNavy = tone === "navy";
  const hasBanner = Boolean(banner) && isNavy;
  const minHeight = hasBanner
    ? bannerHeaderHeight(insets.top, stretch)
    : undefined;
  // The title and the bell go on the open side of the art.
  const textOnLeft = hasBanner && banner?.figure === "right";

  return (
    <View
      style={[
        styles.base,
        isNavy ? styles.navy : styles.surface,
        { paddingTop: insets.top + spacing.sm, minHeight },
        hasBanner && styles.bannered,
      ]}
    >
      {hasBanner && banner && minHeight ? (
        <BannerBackdrop
          banner={banner}
          initialSize={{ width: windowWidth, height: minHeight }}
        />
      ) : null}
      {brand && isNavy && !hasBanner ? (
        <BrandWatermark size={180} opacity={0.1} style={styles.watermark} />
      ) : null}
      <View style={[styles.row, textOnLeft && styles.rowReversed]}>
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
            align={textOnLeft ? "end" : "start"}
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              variant="caption"
              color={isNavy ? colors.textOnDarkMuted : colors.textMuted}
              align={textOnLeft ? "end" : "start"}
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

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    base: {
      position: "relative",
      overflow: "hidden",
      direction: "ltr",
      paddingHorizontal: gutter,
      paddingBottom: spacing.lg,
      borderBottomLeftRadius: 22,
      borderBottomRightRadius: 22,
    },
    navy: {
      backgroundColor: colors.navy,
    },
    surface: {
      backgroundColor: colors.surface,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    bannered: {
      // Extra height goes above the title, so the artwork shows and the text
      // stays low and close to the content below.
      justifyContent: "flex-end",
    },
    watermark: {
      position: "absolute",
      start: 0,
      end: 0,
      bottom: -44,
      alignItems: "center",
    },
    rowReversed: {
      // The header is always laid out left-to-right (see `base`), so this puts
      // the texts and the bell on the left.
      flexDirection: "row-reverse",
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
      marginTop: spacing.md,
    },
  })
