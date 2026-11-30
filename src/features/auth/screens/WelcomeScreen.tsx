import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { Button, Screen, Text } from '@/shared/components';
import { colors, gutter, spacing } from '@/shared/theme';
import type { AuthStackScreenProps } from '@/navigation/types';

import { authCopy } from '../copy';

export function WelcomeScreen({ navigation }: AuthStackScreenProps<'Welcome'>) {
  const copy = authCopy.welcome;
  return (
    <Screen edges={['top', 'bottom']} style={styles.screen}>
      <View style={styles.content}>
        <View style={styles.mark}><Text variant="display" color={colors.primary}>ψ</Text></View>
        <View style={styles.heading}>
          <Text variant="label" color={colors.primary}>{copy.eyebrow}</Text>
          <Text variant="display" color={colors.textOnDark} style={styles.title}>{copy.title}</Text>
        </View>
        <Text variant="body" color={colors.textOnDarkMuted}>{copy.body}</Text>
        <View style={styles.bullets}>{['ملفات مرتبة حسب المادة', 'وصول سهل للمحتوى', 'تقدّمك محفوظ دائماً'].map((item) => <View key={item} style={styles.bullet}><Ionicons name="checkmark-circle" size={20} color={colors.primary} /><Text variant="body" color={colors.textOnDark}>{item}</Text></View>)}</View>
      </View>
      <View style={styles.footer}>
        <Button label={copy.start} onPress={() => navigation.navigate('Register')} fullWidth size="lg" />
        <Button label={copy.login} onPress={() => navigation.navigate('Login')} fullWidth variant="dark" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ screen: { backgroundColor: colors.navy }, content: { flex: 1, paddingHorizontal: gutter, justifyContent: 'center', gap: spacing.md }, mark: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.navySoft, marginBottom: spacing.lg }, heading: { alignSelf: 'stretch', alignItems: 'flex-start' }, title: { fontSize: 32, lineHeight: 48 }, bullets: { marginTop: spacing.xl, gap: spacing.md }, bullet: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm }, footer: { paddingHorizontal: gutter, paddingBottom: spacing.md, gap: spacing.sm } });
