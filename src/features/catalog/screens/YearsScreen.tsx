import { StyleSheet, View } from 'react-native';
import { Card, Header, Screen, Text } from '@/shared/components';
import { colors, gutter, spacing } from '@/shared/theme';
import type { BrowseStackScreenProps } from '@/navigation/types';
import { years } from '../data/mock';
export function YearsScreen({ navigation }: BrowseStackScreenProps<'Years'>) { return <Screen><Header title="اختر السنة الدراسية" subtitle="اختر السنة التي تريد متابعة موادها" /><View style={styles.grid}>{years.map((year) => <Card key={year.id} tone={year.order === 1 ? 'primarySoft' : 'surface'} onPress={() => navigation.navigate('Semesters', { yearId: year.id, yearLabel: year.title })} style={styles.card}><Text variant="display" color={colors.primaryStrong}>{year.order}</Text><Text variant="subtitle">{year.title}</Text><Text variant="caption">{year.subjectCount} مواد دراسية</Text></Card>)}</View></Screen>; }
const styles = StyleSheet.create({ grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, padding: gutter }, card: { width: '48%', height: 122, justifyContent: 'space-between', paddingVertical: spacing.md } });
