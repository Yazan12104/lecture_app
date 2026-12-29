import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { ProfileStackScreenProps } from "@/navigation/types";
import { signOut } from "@/shared/api";
import {
  Avatar,
  BannerBackdrop,
  Card,
  IconChip,
  ListRow,
  Screen,
  Text,
} from "@/shared/components";
import { NotificationBell } from "@/shared/notifications";
import { useSession } from "@/shared/store/session";
import {
  banners,
  gutter,
  radii,
  spacing,
  useThemedStyles,
  type ThemeColors,
} from "@/shared/theme";

import { profileCopy } from "../copy";

export function ProfileScreen({
  navigation,
}: ProfileStackScreenProps<"Profile">) {
  const { colors, styles } = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const session = useSession();
  const [signingOut, setSigningOut] = useState(false);
  const root = navigation.getParent()?.getParent();
  const name = session
    ? `${session.user.first_name} ${session.user.last_name}`.trim()
    : profileCopy.name;
  const meta = session?.user.phone || profileCopy.memberSince;

  return (
    <Screen scroll edges={["bottom"]} contentStyle={styles.screen}>
      <View style={[styles.hero, { paddingTop: insets.top + spacing.xl }]}>
        {/* Heavier veil than the headers: the avatar and name sit over the art. */}
        <BannerBackdrop banner={banners.profile} scrim={0.45} />

        <NotificationBell
          tone="onDark"
          onPress={() => navigation.navigate("Notifications")}
          style={[styles.heroBell, { top: insets.top + spacing.md }]}
        />

        <View style={styles.avatarRing}>
          <Avatar name={name} size={66} tone="primary" />
        </View>

        <Text variant="title" color={colors.textOnDark} align="center">
          {name}
        </Text>

        <View style={styles.metaRow}>
          <Text variant="caption" color={colors.textOnDarkMuted}>
            {profileCopy.role}
          </Text>
          <View style={styles.dot} />
          <Text variant="caption" color={colors.textOnDarkMuted}>
            {meta}
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <Text variant="label" color={colors.textMuted}>
          {profileCopy.sectionAccount}
        </Text>

        <Card padded={false} style={styles.menu}>
          <ListRow
            title={profileCopy.menu.edit}
            subtitle={profileCopy.menu.editHint}
            leading={
              <IconChip icon="person-outline" tone="primary" size={38} />
            }
            onPress={() => root?.navigate("EditProfile")}
          />
          <ListRow
            title={profileCopy.menu.terms}
            subtitle={profileCopy.menu.termsHint}
            leading={
              <IconChip icon="document-text-outline" tone="mint" size={38} />
            }
            onPress={() => root?.navigate("Terms")}
          />
          <ListRow
            title={profileCopy.menu.settings}
            subtitle={profileCopy.menu.settingsHint}
            leading={<IconChip icon="settings-outline" tone="sky" size={38} />}
            onPress={() => root?.navigate("Settings")}
            last
          />
        </Card>

        <Text variant="label" color={colors.textMuted}>
          {profileCopy.sectionSupport}
        </Text>

        <Card padded={false} style={styles.menu}>
          <ListRow
            title={profileCopy.menu.support}
            subtitle={profileCopy.menu.supportHint}
            leading={
              <IconChip icon="help-circle-outline" tone="peach" size={38} />
            }
            onPress={() => root?.navigate("Support")}
            last
          />
        </Card>

        <Card padded={false} style={styles.logout}>
          <ListRow
            title={profileCopy.signOut}
            subtitle={profileCopy.signOutHint}
            leading={
              <IconChip icon="log-out-outline" tone="danger" size={38} />
            }
            disabled={signingOut}
            onPress={() => {
              if (signingOut) return;
              setSigningOut(true);
              void signOut();
            }}
            destructive
            last
          />
        </Card>
        <View
          accessible
          accessibilityRole="text"
          accessibilityLabel={profileCopy.credits.accessibilityLabel}
          style={styles.credits}
        >
          <Text
            variant="caption"
            color={colors.textSubtle}
            align="center"
            style={styles.poweredBy}
          >
            {profileCopy.credits.poweredBy}
          </Text>
          <Text variant="caption" color={colors.textSubtle} align="center">
            {profileCopy.credits.copyright}
          </Text>
        </View>
      </View>
    </Screen>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    screen: {
      paddingBottom: spacing.xxl,
    },
    hero: {
      position: "relative",
      overflow: "hidden",
      alignItems: "center",
      gap: spacing.xs,
      paddingHorizontal: gutter,
      paddingBottom: spacing.xxxl,
      backgroundColor: colors.navy,
      borderBottomLeftRadius: 28,
      borderBottomRightRadius: 28,
    },
    heroBell: {
      position: "absolute",
      right: gutter,
    },
    avatarRing: {
      width: 96,
      height: 96,
      marginBottom: spacing.sm,
      borderRadius: radii.circle,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: colors.onDarkBorder,
      backgroundColor: colors.onDarkSurface,
    },
    metaRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
    },
    dot: {
      width: 3,
      height: 3,
      borderRadius: radii.circle,
      backgroundColor: colors.textOnDarkMuted,
    },
    body: {
      padding: gutter,
      gap: spacing.sm,
    },
    menu: {
      overflow: "hidden",
      marginBottom: spacing.md,
    },
    credits: {
      alignItems: "center",
      gap: spacing.xxs,
      paddingVertical: spacing.xs,
    },
    poweredBy: {
      writingDirection: "ltr",
    },
    logout: {
      overflow: "hidden",
      marginTop: spacing.md,
      borderColor: colors.dangerSoft,
    },
  });
