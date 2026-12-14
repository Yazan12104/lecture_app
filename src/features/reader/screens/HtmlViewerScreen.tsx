import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { Card, Screen, Text } from '@/shared/components';
import { gutter, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';
export function HtmlViewerScreen({ title = 'بنك الأسئلة' }: { title?: string }) {
  const { colors, styles } = useThemedStyles(createStyles); return <Screen edges={['top']}><View style={styles.top}><Ionicons name="chevron-forward" size={26} color={colors.textOnDark} /><Text variant="bodyStrong" color={colors.textOnDark} numberOfLines={1} style={styles.title}>{title}</Text></View><View style={styles.body}><Card style={styles.panel}><Ionicons name="code-slash-outline" size={44} color={colors.primaryStrong} /><Text variant="subtitle">محتوى تفاعلي</Text><Text variant="body" color={colors.textMuted} align="center">ستظهر هنا صفحة بنك الأسئلة التي يقدمها الخادم بشكل آمن.</Text></Card></View></Screen>; }
const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({ top: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: gutter, backgroundColor: colors.navy }, title: { flex: 1 }, body: { flex: 1, padding: gutter, justifyContent: 'center' }, panel: { alignItems: 'center', gap: spacing.md, minHeight: 300, justifyContent: 'center' } });
