import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet } from 'react-native';
import type { RootStackScreenProps } from '@/navigation/types';
import { Button, Card, ErrorState, LoadingState, PriceTag, Screen, Text } from '@/shared/components';
import { spacing, useThemeColors } from '@/shared/theme';
import { apiErrorCopy } from '@/shared/utils';
import { usePaymentConfig } from '../hooks';

export function PaymentInstructionsScreen({ navigation, route }: RootStackScreenProps<'PaymentInstructions'>) {
  const colors = useThemeColors();
  const query = usePaymentConfig(); const config = query.data;
  return <Screen scroll padded><Text variant="title">تعليمات الدفع</Text>{query.isPending ? <LoadingState /> : query.isError || !config ? <ErrorState {...apiErrorCopy(query.error)} onRetry={() => void query.refetch()} /> : <><Card tone="primarySoft" style={styles.qr}>{config.qr_image_url ? <Image source={{ uri: config.qr_image_url }} style={styles.image} resizeMode="contain" /> : <Ionicons name="qr-code-outline" size={90} color={colors.text} />}</Card><Card style={styles.info}><Text variant="label">اسم الحساب</Text><Text variant="subtitle">{config.account_name}</Text><Text variant="label">رقم الحساب</Text><Text variant="headline">{config.account_number}</Text>{route.params.price !== undefined ? <><Text variant="label">المبلغ المطلوب</Text><PriceTag amount={route.params.price} currency={config.currency} /></> : null}{config.instructions ? <Text variant="body">{config.instructions}</Text> : null}</Card><Text variant="body" color={colors.textMuted}>بعد التحويل، أدخل مرجع الدفع ليتمكن المسؤول من مراجعة الطلب.</Text><Button label="لقد دفعت" onPress={() => navigation.navigate('SubmitTransaction', route.params)} fullWidth size="lg" /></>}</Screen>;
}
const styles = StyleSheet.create({ qr: { alignItems: 'center', marginVertical: spacing.xl }, image: { width: 180, height: 180 }, info: { gap: spacing.xs, marginBottom: spacing.xl } });
