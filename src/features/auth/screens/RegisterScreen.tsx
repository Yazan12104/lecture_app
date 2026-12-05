import { useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import type { AuthStackScreenProps } from '@/navigation/types';
import { Button, Text, TextField } from '@/shared/components';
import { setSession } from '@/shared/store/session';
import { colors, radii, spacing } from '@/shared/theme';

import { loginStudent, registerStudent, type UniversityCard } from '../api';
import { AuthForm } from '../components/AuthForm';
import { authCopy } from '../copy';
import { authErrorMessage } from '../errors';

function guessMime(fileName?: string | null) {
  const lower = (fileName ?? '').toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.heic')) return 'image/heic';
  if (lower.endsWith('.heif')) return 'image/heif';
  return 'image/jpeg';
}

function toUniversityCard(
  asset: ImagePicker.ImagePickerAsset
): UniversityCard {
  const type = asset.mimeType ?? guessMime(asset.fileName);
  const extension = type.split('/')[1]?.replace('jpeg', 'jpg') ?? 'jpg';

  return {
    uri: asset.uri,
    name: asset.fileName ?? `university-card.${extension}`,
    type,
    file: asset.file,
  };
}

export function RegisterScreen({ navigation }: AuthStackScreenProps<'Register'>) {
  const queryClient = useQueryClient();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [card, setCard] = useState<UniversityCard | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const pickCard = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError(authCopy.register.cardPermission);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.9,
      });

      if (result.canceled || result.assets.length === 0) return;

      setCard(toUniversityCard(result.assets[0]));
      setError('');
    } catch {
      setError(authCopy.register.cardInvalid);
    }
  };

  const submit = async () => {
    if (submitting) return;

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      phone.trim().length < 7 ||
      password.length < 8
    ) {
      setError(authCopy.register.invalid);
      return;
    }

    if (!card) {
      setError(authCopy.register.cardRequired);
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await registerStudent({
        firstName,
        lastName,
        phone,
        password,
        universityCard: card,
      });

      // Registration does not issue a token, so sign in with the same
      // credentials to put the student into the pending-approval state.
      const session = await loginStudent({
        phone: phone.trim(),
        password,
      });

      queryClient.clear();
      await setSession(session);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthForm title={authCopy.register.title} body={authCopy.register.body}>
      <TextField
        label={authCopy.register.firstName}
        value={firstName}
        onChangeText={(value) => {
          setFirstName(value);
          setError('');
        }}
        autoCapitalize="words"
        autoComplete="given-name"
        icon="person-outline"
        editable={!submitting}
      />
      <TextField
        label={authCopy.register.lastName}
        value={lastName}
        onChangeText={(value) => {
          setLastName(value);
          setError('');
        }}
        autoCapitalize="words"
        autoComplete="family-name"
        icon="person-outline"
        editable={!submitting}
      />
      <TextField
        label={authCopy.register.phone}
        value={phone}
        onChangeText={(value) => {
          setPhone(value);
          setError('');
        }}
        keyboardType="phone-pad"
        autoComplete="tel"
        icon="call-outline"
        editable={!submitting}
      />
      <TextField
        label={authCopy.register.password}
        value={password}
        onChangeText={(value) => {
          setPassword(value);
          setError('');
        }}
        secureTextEntry
        hint={authCopy.register.passwordHint}
        autoComplete="new-password"
        icon="lock-closed-outline"
        editable={!submitting}
      />

      <View style={styles.cardField}>
        <Text variant="label">{authCopy.register.card}</Text>
        <Text variant="caption" color={colors.textMuted}>
          {authCopy.register.cardHint}
        </Text>

        {card ? (
          <View style={styles.preview}>
            <Image
              source={{ uri: card.uri }}
              style={styles.previewImage}
              resizeMode="cover"
            />
            <Text variant="caption" color={colors.textMuted} numberOfLines={1}>
              {card.name}
            </Text>
          </View>
        ) : null}

        <Button
          label={
            card
              ? authCopy.register.cardChange
              : authCopy.register.cardSelect
          }
          onPress={() => {
            void pickCard();
          }}
          variant="secondary"
          icon="image-outline"
          disabled={submitting}
          fullWidth
        />
      </View>

      {error ? (
        <Text
          variant="caption"
          color={colors.dangerStrong}
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      ) : null}

      <Text variant="caption" color={colors.textMuted}>
        {authCopy.register.consent}
      </Text>
      <Button
        label={authCopy.register.submit}
        onPress={() => {
          void submit();
        }}
        loading={submitting}
        fullWidth
      />
      <View style={styles.line}>
        <Text variant="caption" color={colors.textMuted}>
          {authCopy.register.haveAccount}
        </Text>
        <Button
          label={authCopy.register.login}
          onPress={() => navigation.navigate('Login')}
          variant="ghost"
          size="sm"
          disabled={submitting}
        />
      </View>
    </AuthForm>
  );
}

const styles = StyleSheet.create({
  line: { alignItems: 'center', gap: spacing.xs },
  cardField: {
    gap: spacing.sm,
  },
  preview: {
    gap: spacing.xs,
  },
  previewImage: {
    width: '100%',
    height: 150,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceMuted,
  },
});
