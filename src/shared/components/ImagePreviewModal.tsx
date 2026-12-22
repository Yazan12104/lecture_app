import { Image, Modal, Pressable, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { commonCopy } from '@/shared/copy';
import { spacing } from '@/shared/theme';

import { IconButton } from './IconButton';

type ImagePreviewModalProps = {
  visible: boolean;
  /** Absolute URI of the image. */
  uri: string;
  onClose: () => void;
  /** Spoken description of the image. */
  label?: string;
};

/**
 * Shows one image as large as the screen allows. The background is white on
 * purpose, in light and dark mode: a QR code has to be dark on light to be
 * scanned from another phone. Tap anywhere, the close button or Android back
 * to leave.
 */
export function ImagePreviewModal({ visible, uri, onClose, label }: ImagePreviewModalProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      {/* The app's bar is light (for navy headers); on white it needs dark icons. */}
      <StatusBar barStyle="dark-content" />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={commonCopy.a11y.close}
        onPress={onClose}
        style={styles.backdrop}
      >
        <Image
          source={{ uri }}
          resizeMode="contain"
          accessibilityLabel={label}
          style={[
            styles.image,
            { marginTop: insets.top + spacing.xxl, marginBottom: insets.bottom + spacing.lg },
          ]}
        />
      </Pressable>

      <View
        pointerEvents="box-none"
        style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}
      >
        <IconButton icon="close" label={commonCopy.a11y.close} tone="surface" onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: spacing.md,
  },
  image: {
    flex: 1,
    width: '100%',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    start: 0,
    paddingHorizontal: spacing.md,
  },
});
