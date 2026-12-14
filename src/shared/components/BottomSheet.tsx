import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { commonCopy } from '@/shared/copy';
import { radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';

import { IconButton } from './IconButton';
import { Text } from './Text';

type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  dismissable?: boolean;
};

export function BottomSheet({
  visible,
  onClose,
  title,
  children,
  dismissable = true,
}: BottomSheetProps) {
  const { styles } = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={dismissable ? onClose : undefined}
    >
      <View style={styles.root}>
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          accessibilityLabel={commonCopy.a11y.close}
          disabled={!dismissable}
          onPress={onClose}
        >
          <View style={styles.backdrop} />
        </Pressable>

        <View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            { paddingBottom: insets.bottom + spacing.lg },
          ]}
        >
          <View style={styles.handle} />
          {title ? (
            <View style={styles.header}>
              <Text variant="headline" style={styles.title}>
                {title}
              </Text>
              {dismissable ? (
                <IconButton
                  icon="close"
                  label={commonCopy.a11y.close}
                  onPress={onClose}
                  size={36}
                />
              ) : null}
            </View>
          ) : null}
          {children}
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    root: {
      flex: 1,
      justifyContent: 'flex-end',
    },
    backdrop: {
      flex: 1,
      backgroundColor: colors.overlay,
    },
    sheet: {
      maxHeight: '88%',
      backgroundColor: colors.surface,
      borderTopLeftRadius: radii.xxl,
      borderTopRightRadius: radii.xxl,
      paddingTop: spacing.sm,
      paddingHorizontal: spacing.xl,
    },
    handle: {
      alignSelf: 'center',
      width: 44,
      height: 5,
      borderRadius: radii.pill,
      backgroundColor: colors.border,
      marginBottom: spacing.md,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginBottom: spacing.md,
    },
    title: {
      flex: 1,
    },
  })
