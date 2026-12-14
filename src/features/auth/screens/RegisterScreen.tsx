import { useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import type { AuthStackScreenProps } from '@/navigation/types';
import { Button, Text, TextField } from '@/shared/components';
import { useLiveForm } from '@/shared/hooks';
import { setSession } from '@/shared/store/session';
import { radii, spacing, useThemedStyles, type ThemeColors } from '@/shared/theme';

import { loginStudent, registerStudent, type UniversityCard } from '../api';
import { AuthForm } from '../components/AuthForm';
import { PasswordFeedback } from '../components/PasswordFeedback';
import { authCopy } from '../copy';
import { authErrorMessage } from '../errors';
import { meetsPasswordRules } from '../password';
import { registerSchema, type RegisterFormValues } from '../validation';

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

// Keeps the rule chips and strength bar visible under the password field
// while the keyboard is open.
const PASSWORD_KEYBOARD_CLEARANCE = 140;

const initialValues: RegisterFormValues = {
  firstName: '',
  lastName: '',
  phone: '',
  password: '',
  card: null,
};

export function RegisterScreen({ navigation }: AuthStackScreenProps<'Register'>) {
  const { colors, styles } = useThemedStyles(createStyles);
  const queryClient = useQueryClient();
  const form = useLiveForm(registerSchema, initialValues);
  const { values } = form;

  // Server-side or picker failures; field errors come from Zod.
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const card = values.card;
  const passwordError = form.errorFor('password');
  const passwordFeedbackVisible =
    values.password.length > 0 || Boolean(passwordError);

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

      form.setValue('card', toUniversityCard(result.assets[0]));
      setError('');
    } catch {
      setError(authCopy.register.cardInvalid);
    }
  };

  const submit = async () => {
    if (submitting) return;

    // Reveal every remaining error at once; stop if anything fails.
    form.touchAll();
    const data = form.data;
    if (!data) return;

    setSubmitting(true);
    setError('');

    try {
      await registerStudent({
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        password: data.password,
        universityCard: data.card,
      });

      // Registration does not issue a token, so sign in with the same
      // credentials. The account is not approved yet, so the student lands on
      // the "pending verification" experience inside the app.
      const session = await loginStudent({
        phone: data.phone,
        password: data.password,
      });

      queryClient.clear();
      await setSession(session);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const clearServerError = () => setError('');

  return (
    <AuthForm title={authCopy.register.title} body={authCopy.register.body}>
      <TextField
        label={authCopy.register.firstName}
        value={values.firstName}
        onChangeText={(value) => {
          form.setValue('firstName', value);
          clearServerError();
        }}
        onBlur={() => form.touch('firstName')}
        error={form.errorFor('firstName')}
        success={form.isFieldValid('firstName')}
        autoCapitalize="words"
        autoComplete="given-name"
        icon="person-outline"
        editable={!submitting}
      />
      <TextField
        label={authCopy.register.lastName}
        value={values.lastName}
        onChangeText={(value) => {
          form.setValue('lastName', value);
          clearServerError();
        }}
        onBlur={() => form.touch('lastName')}
        error={form.errorFor('lastName')}
        success={form.isFieldValid('lastName')}
        autoCapitalize="words"
        autoComplete="family-name"
        icon="person-outline"
        editable={!submitting}
      />
      <TextField
        label={authCopy.register.phone}
        value={values.phone}
        onChangeText={(value) => {
          form.setValue('phone', value);
          clearServerError();
        }}
        onBlur={() => form.touch('phone')}
        error={form.errorFor('phone')}
        success={form.isFieldValid('phone')}
        keyboardType="phone-pad"
        autoComplete="tel"
        icon="call-outline"
        editable={!submitting}
      />
      <View>
        <TextField
          label={authCopy.register.password}
          value={values.password}
          onChangeText={(value) => {
            form.setValue('password', value);
            clearServerError();
          }}
          onBlur={() => form.touch('password')}
          hint={
            passwordFeedbackVisible ? undefined : authCopy.register.passwordHint
          }
          // The checklist below is the message; the field only turns red.
          invalid={Boolean(passwordError)}
          success={
            form.isFieldValid('password') && meetsPasswordRules(values.password)
          }
          secureTextEntry
          keyboardClearance={PASSWORD_KEYBOARD_CLEARANCE}
          autoComplete="new-password"
          icon="lock-closed-outline"
          editable={!submitting}
        />
        <PasswordFeedback
          password={values.password}
          visible={passwordFeedbackVisible}
        />
        {passwordError && values.password.length === 0 ? (
          <Text
            variant="caption"
            color={colors.dangerStrong}
            style={styles.passwordRequired}
            accessibilityLiveRegion="polite"
          >
            {passwordError}
          </Text>
        ) : null}
      </View>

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

        {form.errorFor('card') ? (
          <Text
            variant="caption"
            color={colors.dangerStrong}
            accessibilityLiveRegion="polite"
          >
            {form.errorFor('card')}
          </Text>
        ) : null}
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

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    line: { alignItems: 'center', gap: spacing.xs },
    passwordRequired: {
      marginTop: spacing.xs + 2,
    },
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
  })
