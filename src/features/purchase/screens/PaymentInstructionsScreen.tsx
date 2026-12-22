import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import type { RootStackScreenProps } from '@/navigation/types';
import { Button, Card, ErrorState, ImagePreviewModal, LoadingState, PriceTag, Screen, Text } from '@/shared/components';
import { commonCopy } from '@/shared/copy';
import { radii, spacing, useThemeColors } from '@/shared/theme';
import { apiErrorCopy, resolveMediaUrl } from '@/shared/utils';
import { usePaymentConfig } from '../hooks';

export function PaymentInstructionsScreen({ navigation, route }: RootStackScreenProps<'PaymentInstructions'>) {
  const colors = useThemeColors();
  const query = usePaymentConfig();
  const config = query.data;
  const [previewOpen, setPreviewOpen] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);

  const qrUri = config?.qr_image_url ? resolveMediaUrl(config.qr_image_url) : '';
  const showQr = qrUri !== '' && !qrFailed;

  return (
    <Screen scroll padded>
      <Text variant="title">تعليمات الدفع</Text>
      {query.isPending ? (
        <LoadingState />
      ) : query.isError || !config ? (
        <ErrorState {...apiErrorCopy(query.error)} onRetry={() => void query.refetch()} />
      ) : (
        <>
          <Card tone="primarySoft" style={styles.qr}>
            {showQr ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={commonCopy.a11y.expandImage}
                onPress={() => setPreviewOpen(true)}
                style={({ pressed }) => [styles.qrButton, pressed && styles.pressed]}
              >
                {/* A white tile in both themes: the code must stay dark on light. */}
                <Image
                  source={{ uri: qrUri }}
                  style={styles.image}
                  resizeMode="contain"
                  onError={() => setQrFailed(true)}
                />
                <View style={styles.expandBadge} pointerEvents="none">
                  <Ionicons name="expand-outline" size={16} color={colors.white} />
                </View>
              </Pressable>
            ) : (
              <Ionicons name="qr-code-outline" size={90} color={colors.text} />
            )}
          </Card>
          <Card style={styles.info}>
            <Text variant="label">اسم الحساب</Text>
            <Text variant="subtitle">{config.account_name}</Text>
            <Text variant="label">رقم الحساب</Text>
            <Text variant="headline">{config.account_number}</Text>
            {route.params.price !== undefined ? (
              <>
                <Text variant="label">المبلغ المطلوب</Text>
                <PriceTag amount={route.params.price} currency={config.currency} />
              </>
            ) : null}
            {config.instructions ? <Text variant="body">{config.instructions}</Text> : null}
          </Card>
          <Text variant="body" color={colors.textMuted}>
            بعد التحويل، أدخل مرجع الدفع ليتمكن المسؤول من مراجعة الطلب.
          </Text>
          <Button label="لقد دفعت" onPress={() => navigation.navigate('SubmitTransaction', route.params)} fullWidth size="lg" />
          <ImagePreviewModal visible={previewOpen} uri={qrUri} onClose={() => setPreviewOpen(false)} label="رمز الدفع" />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  qr: { alignItems: 'center', marginVertical: spacing.xl },
  qrButton: { borderRadius: radii.md, backgroundColor: '#FFFFFF', padding: spacing.sm },
  pressed: { opacity: 0.85 },
  image: { width: 220, height: 220 },
  expandBadge: {
    position: 'absolute',
    bottom: spacing.xs,
    end: spacing.xs,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(16, 26, 48, 0.7)',
  },
  info: { gap: spacing.xs, marginBottom: spacing.xl },
});
