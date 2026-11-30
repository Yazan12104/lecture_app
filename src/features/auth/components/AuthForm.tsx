import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card, Screen, Text } from '@/shared/components';
import { colors, gutter, spacing } from '@/shared/theme';

type AuthFormProps = { title: string; body: string; children: ReactNode };

export function AuthForm({ title, body, children }: AuthFormProps) {
  return (
    <Screen scroll edges={['top']} contentStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.mark}><Text variant="title" color={colors.primary}>ψ</Text></View>
        <Text variant="display" color={colors.textOnDark}>{title}</Text>
        <Text variant="body" color={colors.textOnDarkMuted}>{body}</Text>
      </View>
      <Card style={styles.card}>{children}</Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxxl },
  hero: { backgroundColor: colors.navy, paddingHorizontal: gutter, paddingTop: spacing.xxxl, paddingBottom: spacing.giant, gap: spacing.sm, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  mark: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.navySoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  card: { marginHorizontal: gutter, marginTop: -spacing.xxl, gap: spacing.lg },
});
