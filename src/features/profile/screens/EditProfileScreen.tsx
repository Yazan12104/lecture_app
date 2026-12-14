import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { RootStackScreenProps } from '@/navigation/types';
import {
  BottomSheet,
  Button,
  Card,
  IconChip,
  Screen,
  Text,
  TextField,
} from '@/shared/components';
import { commonCopy } from '@/shared/copy';
import { useLiveForm } from '@/shared/hooks';
import {
  updateSessionUser,
  useSession,
} from '@/shared/store/session';
import { gutter, spacing, useThemeColors } from '@/shared/theme';
import type { StudentUser } from '@/shared/types';
import { normalizeSyrianPhone } from '@/shared/utils';

import { changeStudentPassword, updateStudentProfile } from '../api';
import { profileCopy } from '../copy';
import { profileErrorMessage } from '../errors';
import {
  editProfileSchema,
  type EditProfileFormValues,
} from '../validation';

const copy = profileCopy.editProfile;

type EditProfileScreenProps = RootStackScreenProps<'EditProfile'>;

export function EditProfileScreen({ navigation }: EditProfileScreenProps) {
  const session = useSession();

  // The route is only reachable while signed in; keep the guard so a session
  // that is cleared mid-flight cannot crash the form.
  if (!session) return null;

  return (
    <EditProfileForm
      navigation={navigation}
      user={session.user}
      key={session.user.id}
    />
  );
}

type EditProfileFormProps = {
  navigation: EditProfileScreenProps['navigation'];
  user: StudentUser;
};

function EditProfileForm({ navigation, user }: EditProfileFormProps) {
  const colors = useThemeColors();
  const form = useLiveForm(editProfileSchema, {
    firstName: user.first_name,
    lastName: user.last_name,
    phone: user.phone,
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  } satisfies EditProfileFormValues);

  const { values } = form;
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  const profileChanged =
    values.firstName.trim() !== user.first_name ||
    values.lastName.trim() !== user.last_name ||
    normalizeSyrianPhone(values.phone) !== user.phone;

  const changingPassword = Boolean(
    values.currentPassword || values.newPassword || values.confirmPassword
  );

  const hasChanges = profileChanged || changingPassword;

  const clearServerError = () => setError('');

  const submit = async () => {
    if (submitting) return;

    // Reveal every remaining error at once; stop if anything fails.
    form.touchAll();
    const data = form.data;
    if (!data) return;

    if (!hasChanges) {
      setError(copy.noChanges);
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      if (profileChanged) {
        const updated = await updateStudentProfile({
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone,
        });
        await updateSessionUser(updated);
      }

      if (changingPassword) {
        await changeStudentPassword({
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
        });
      }

      // The native alert does not follow the app theme, so the confirmation
      // is shown in the shared bottom sheet instead.
      setSaved(true);
    } catch (err) {
      setError(profileErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const closeSaved = () => {
    setSaved(false);
    navigation.goBack();
  };

  return (
    <>
      <Screen scroll contentStyle={styles.content}>
        <Card style={styles.card}>
          <Text variant="subtitle">{copy.sectionPersonal}</Text>

          <TextField
            label={copy.firstName}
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
            label={copy.lastName}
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
            label={copy.phone}
            value={values.phone}
            onChangeText={(value) => {
              form.setValue('phone', value);
              clearServerError();
            }}
            onBlur={() => form.touch('phone')}
            error={form.errorFor('phone')}
            success={form.isFieldValid('phone')}
            hint={copy.phoneHint}
            keyboardType="phone-pad"
            autoComplete="tel"
            icon="call-outline"
            editable={!submitting}
          />
        </Card>

        <Card style={styles.card}>
          <Text variant="subtitle">{copy.sectionPassword}</Text>
          <Text variant="caption" color={colors.textMuted}>
            {copy.passwordHint}
          </Text>

          <TextField
            label={copy.currentPassword}
            value={values.currentPassword}
            onChangeText={(value) => {
              form.setValue('currentPassword', value);
              clearServerError();
            }}
            onBlur={() => form.touch('currentPassword')}
            error={form.errorFor('currentPassword')}
            secureTextEntry
            autoComplete="current-password"
            icon="lock-closed-outline"
            editable={!submitting}
          />

          <TextField
            label={copy.newPassword}
            value={values.newPassword}
            onChangeText={(value) => {
              form.setValue('newPassword', value);
              clearServerError();
            }}
            onBlur={() => form.touch('newPassword')}
            error={form.errorFor('newPassword')}
            hint={copy.newPasswordHint}
            secureTextEntry
            autoComplete="new-password"
            icon="lock-closed-outline"
            editable={!submitting}
          />

          <TextField
            label={copy.confirmPassword}
            value={values.confirmPassword}
            onChangeText={(value) => {
              form.setValue('confirmPassword', value);
              clearServerError();
            }}
            onBlur={() => form.touch('confirmPassword')}
            error={form.errorFor('confirmPassword')}
            secureTextEntry
            autoComplete="new-password"
            icon="lock-closed-outline"
            editable={!submitting}
          />
        </Card>

        {error ? (
          <View style={styles.errorWrap}>
            <Text
              variant="caption"
              color={colors.dangerStrong}
              accessibilityLiveRegion="polite"
            >
              {error}
            </Text>
          </View>
        ) : null}

        <Button
          label={copy.save}
          onPress={() => {
            void submit();
          }}
          loading={submitting}
          disabled={!hasChanges}
          fullWidth
        />
      </Screen>

      <BottomSheet
        visible={saved}
        onClose={closeSaved}
        title={copy.savedTitle}
      >
        <View style={styles.success}>
          <IconChip icon="checkmark-circle" tone="success" size={64} />
          <Text variant="body" color={colors.textMuted} align="center">
            {copy.savedBody}
          </Text>
        </View>
        <Button
          label={commonCopy.actions.done}
          onPress={closeSaved}
          fullWidth
        />
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: gutter,
    gap: spacing.md,
  },
  card: {
    gap: spacing.md,
  },
  errorWrap: {
    paddingHorizontal: spacing.xs,
  },
  success: {
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
});
