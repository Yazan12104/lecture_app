import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { fontFamily, useThemeColors } from '@/shared/theme';

import { Text } from './Text';

type AvatarProps = {
  name?: string;
  size?: number;
  tone?: 'primary' | 'navy';
};

export function Avatar({ name, size = 48, tone = 'primary' }: AvatarProps) {
  const colors = useThemeColors();
  const initial = name?.trim().charAt(0);
  const isPrimary = tone === 'primary';

  return (
    <View
      accessibilityLabel={name}
      style={[
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: isPrimary ? colors.primarySoft : colors.navy,
        },
      ]}
    >
      {initial ? (
        <Text
          style={{
            fontFamily: fontFamily.bold,
            fontSize: size * 0.38,
            lineHeight: size * 0.52,
            color: isPrimary ? colors.primaryStrong : colors.textOnDark,
          }}
        >
          {initial}
        </Text>
      ) : (
        <Ionicons
          name="person"
          size={size * 0.5}
          color={isPrimary ? colors.primary : colors.textOnDark}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
