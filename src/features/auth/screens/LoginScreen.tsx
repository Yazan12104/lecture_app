import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { AuthStackScreenProps } from '@/navigation/types';
import { ApiError } from '@/shared/api';
import { Button, Text, TextField } from '@/shared/components';
import { setSession } from '@/shared/store/session';
import { spacing, useThemeColors } from '@/shared/theme';

import { loginStudent } from '../api';
import { AuthForm } from '../components/AuthForm';
import { authCopy } from '../copy';
import { authErrorMessage } from '../errors';

export function LoginScreen({ navigation }: AuthStackScreenProps<'Login'>) {
  const colors = useThemeColors();
  const queryClient = useQueryClient();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (submitting) return;

    if (phone.trim().length < 7 || password.length < 8) {
      setError(authCopy.login.invalid);
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const session = await loginStudent({
        phone: phone.trim(),
        password,
      });
      queryClient.clear();
      await setSession(session);
    } catch (err) {
      // Rejected accounts get an explanation screen, not an error line.
      if (err instanceof ApiError && err.code === 'REJECTED') {
        navigation.navigate('AccountRejected');
        return;
      }
      setError(authErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthForm title={authCopy.login.title} body={authCopy.login.body}>
      <TextField
        label={authCopy.login.phone}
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
        label={authCopy.login.password}
        value={password}
        onChangeText={(value) => {
          setPassword(value);
          setError('');
        }}
        secureTextEntry
        autoComplete="password"
        error={error || undefined}
        icon="lock-closed-outline"
        editable={!submitting}
        onSubmitEditing={() => {
          void submit();
        }}
      />
      <Button
        label={authCopy.login.submit}
        onPress={() => {
          void submit();
        }}
        loading={submitting}
        fullWidth
      />
      <Button
        label={authCopy.login.forgot}
        onPress={() => navigation.navigate('ForgotPassword')}
        variant="ghost"
        size="sm"
      />
      <View style={styles.line}>
        <Text variant="caption" color={colors.textMuted}>
          {authCopy.login.noAccount}
        </Text>
        <Button
          label={authCopy.login.create}
          onPress={() => navigation.navigate('Register')}
          variant="ghost"
          size="sm"
        />
      </View>
    </AuthForm>
  );
}

const styles = StyleSheet.create({
  line: { marginTop: spacing.sm, alignItems: 'center', gap: spacing.xs },
});
