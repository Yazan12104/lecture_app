import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import type { RootStackScreenProps } from '@/navigation/types';
import { Button, Card, PriceTag, Screen, Text } from '@/shared/components';
import { spacing, useThemeColors } from '@/shared/theme';
import { usePaymentConfig } from '../hooks';

export function UnlockSubjectScreen({ navigation, route }: RootStackScreenProps<'UnlockSubject'>) {
  const colors = useThemeColors();
  const { tableName, itemId, title, price } = route.params;
  const currency = usePaymentConfig().data?.currency;
  const isPackage = tableName === 'packages';
  return <Screen scroll padded><View style={styles.hero}><Ionicons name="lock-open-outline" size={36} color={colors.primaryStrong} /><Text variant="display">{isPackage ? 'اشترِ الباقة' : 'افتح المحتوى'}</Text><Text variant="body" color={colors.textMuted} align="center">{title ?? 'محتوى مقفل'}</Text></View><Card tone="primarySoft"><Text variant="body">{isPackage ? 'تتضمن الباقة كل المحتويات المحددة فيها.' : 'ستحصل على وصول دائم إلى هذا المحتوى.'}</Text></Card>{price !== undefined ? <Card style={styles.price}><Text variant="bodyStrong">المبلغ المطلوب</Text><PriceTag amount={price} currency={currency} size="lg" /></Card> : null}<Button label="متابعة إلى الدفع" onPress={() => navigation.navigate('PaymentInstructions', { tableName, itemId, title, price })} fullWidth size="lg" /><Button label="عرض الباقات" variant="ghost" onPress={() => navigation.navigate('Main', { screen: 'PackagesTab' })} fullWidth /></Screen>;
}
const styles = StyleSheet.create({ hero: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xxxl }, price: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: spacing.lg } });
