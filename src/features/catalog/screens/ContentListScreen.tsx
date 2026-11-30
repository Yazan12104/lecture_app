import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { Badge, BottomSheet, Button, Card, Header, ProgressBar, Screen, Text } from '@/shared/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, gutter, spacing } from '@/shared/theme';
import { useState } from 'react';

const items = Array.from({ length: 7 }, (_, index) => ({ id: `plan-${index + 1}`, title: `خطة الطوارئ ${index + 1}`, pages: 12 + index * 2, accessible: index < 3, progress: index === 1 ? 0.55 : 0 }));
export function ContentListScreen({ navigation, route }: RootStackScreenProps<'ContentList'>) {
  const [locked, setLocked] = useState(false); const title = route.params.title ?? 'المحتوى';
  const open = (item: (typeof items)[number]) => item.accessible ? navigation.navigate('ContentViewer', { contentId: item.id, type: route.params.section === 'past_exams' ? 'past_exam' : 'emergency_plan', title: item.title }) : setLocked(true);
  return <Screen edges={['bottom']}><Header title={title} subtitle="علم النفس العام" onBack={() => navigation.goBack()} /><View style={styles.body}>{items.map((item) => <Card key={item.id} onPress={() => open(item)} style={styles.rowCard}><View style={styles.row}><View style={styles.number}><Text variant="subtitle" color={colors.primaryStrong}>{item.id.split('-')[1]}</Text></View><View style={styles.text}><Text variant="bodyStrong">{item.title}</Text><Text variant="caption">{item.pages} صفحة</Text>{item.progress > 0 ? <ProgressBar value={item.progress} height={5} /> : null}</View>{item.accessible ? <Ionicons name="chevron-back" size={20} color={colors.textMuted} /> : <Badge label="مقفل" tone="warning" icon="lock-closed" />}</View></Card>)}</View><BottomSheet visible={locked} onClose={() => setLocked(false)} title="هذا المحتوى يحتاج إلى فتح المادة"><Text variant="body" color={colors.textMuted} style={styles.sheetText}>افتح المادة لتحصل على جميع خطط الطوارئ والملخصات وبنك الأسئلة.</Text><Button label="فتح المادة" onPress={() => { setLocked(false); navigation.navigate('UnlockSubject', { subjectId: route.params.subjectId }); }} fullWidth /></BottomSheet></Screen>;
}
const styles = StyleSheet.create({ body: { padding: gutter, gap: spacing.sm }, rowCard: { padding: spacing.md }, row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md }, number: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: colors.primarySoft }, text: { flex: 1, gap: 3 }, sheetText: { marginBottom: spacing.lg } });
