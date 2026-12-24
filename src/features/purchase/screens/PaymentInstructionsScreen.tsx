import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import type { RootStackScreenProps } from '@/navigation/types';
import {
  Button,
  Card,
  ErrorState,
  ImagePreviewModal,
  LoadingState,
  PriceTag,
  Screen,
  Text,
} from '@/shared/components';
import { commonCopy } from '@/shared/copy';
import { radii, spacing, useThemeColors } from '@/shared/theme';
import { apiErrorCopy, resolveMediaUrl } from '@/shared/utils';

import { purchaseCopy } from '../copy';
import { usePaymentConfig } from '../hooks';
import { saveQrImage, SaveQrImageError } from '../lib/saveQrImage';

type DownloadStatus = 'idle' | 'saving' | 'saved' | 'permission' | 'failed';

export function PaymentInstructionsScreen({ navigation, route }: RootStackScreenProps<'PaymentInstructions'>) {
  const colors = useThemeColors();
  const query = usePaymentConfig();
  const config = query.data;
  const [previewOpen, setPreviewOpen] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<DownloadStatus>('idle');
  const savingRef = useRef(false);
  const copy = purchaseCopy.paymentInstructions;

  const qrUri = config?.qr_image_url ? resolveMediaUrl(config.qr_image_url) : '';
  const showQr = qrUri !== '' && !qrFailed;
  const saving = downloadStatus === 'saving';

  const downloadMessage =
    downloadStatus === 'saved'
      ? copy.saved
      : downloadStatus === 'permission'
        ? copy.permissionDenied
        : downloadStatus === 'failed'
          ? copy.downloadFailed
          : null;
  const downloadMessageColor =
    downloadStatus === 'saved' ? colors.successStrong : colors.dangerStrong;

  const handleDownloadQr = async () => {
    if (!showQr || savingRef.current) return;

    savingRef.current = true;
    setDownloadStatus('saving');
    try {
      await saveQrImage(qrUri);
      setDownloadStatus('saved');
    } catch (error) {
      setDownloadStatus(
        error instanceof SaveQrImageError && error.reason === 'permission'
          ? 'permission'
          : 'failed'
      );
    } finally {
      savingRef.current = false;
    }
  };

  return (
    <Screen scroll padded>
      <Text variant="title">{copy.title}</Text>
      {query.isPending ? (
        <LoadingState />
      ) : query.isError || !config ? (
        <ErrorState {...apiErrorCopy(query.error)} onRetry={() => void query.refetch()} />
      ) : (
        <>
          <View style={styles.qrSection}>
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
            {showQr ? (
              <View style={styles.download}>
                <Button
                  label={saving ? copy.downloading : copy.downloadQr}
                  icon="download-outline"
                  variant="secondary"
                  onPress={() => void handleDownloadQr()}
                  loading={saving}
                  disabled={saving}
                  fullWidth
                />
                {downloadMessage ? (
                  <Text
                    variant="caption"
                    color={downloadMessageColor}
                    align="center"
                    accessibilityLiveRegion="polite"
                  >
                    {downloadMessage}
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>
          <Card style={styles.info}>
            <Text variant="label">{copy.accountName}</Text>
            <Text variant="subtitle">{config.account_name}</Text>
            <Text variant="label">{copy.accountNumber}</Text>
            <Text variant="headline">{config.account_number}</Text>
            {route.params.price !== undefined ? (
              <>
                <Text variant="label">{copy.amount}</Text>
                <PriceTag amount={route.params.price} currency={config.currency} />
              </>
            ) : null}
            {config.instructions ? <Text variant="body">{config.instructions}</Text> : null}
          </Card>
          <Text variant="body" color={colors.textMuted}>
            {copy.afterTransfer}
          </Text>
          <Button
            label={copy.paidAction}
            onPress={() => navigation.navigate('SubmitTransaction', route.params)}
            fullWidth
            size="lg"
          />
          <ImagePreviewModal
            visible={previewOpen}
            uri={qrUri}
            onClose={() => setPreviewOpen(false)}
            label={copy.qrLabel}
          />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  qrSection: { marginVertical: spacing.xl, gap: spacing.md },
  qr: { alignItems: 'center' },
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
  download: { gap: spacing.xs },
  info: { gap: spacing.xs, marginBottom: spacing.xl },
});
