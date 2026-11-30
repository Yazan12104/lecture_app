import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text, TextField } from '@/shared/components';
import { colors, spacing } from '@/shared/theme';
import { setAuthenticated } from '@/shared/store/session';
import type { AuthStackScreenProps } from '@/navigation/types';
import { authCopy } from '../copy';
import { AuthForm } from '../components/AuthForm';

export function LoginScreen({ navigation }: AuthStackScreenProps<'Login'>) {
  const [phone, setPhone] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState('');
  const submit = () => { if (phone.trim().length < 7 || password.length < 6) { setError(authCopy.login.invalid); return; } setAuthenticated(true); };
  return (
    <AuthForm title={authCopy.login.title} body={authCopy.login.body}>
      <TextField label={authCopy.login.phone} value={phone} onChangeText={(value) => { setPhone(value); setError(''); }} keyboardType="phone-pad" autoComplete="tel" icon="call-outline" />
      <TextField label={authCopy.login.password} value={password} onChangeText={(value) => { setPassword(value); setError(''); }} secureTextEntry autoComplete="password" error={error || undefined} icon="lock-closed-outline" />
      <Button label={authCopy.login.submit} onPress={submit} fullWidth />
      <Button label={authCopy.login.forgot} onPress={() => navigation.navigate('ForgotPassword')} variant="ghost" size="sm" />
      <View style={styles.line}><Text variant="caption" color={colors.textMuted}>{authCopy.login.noAccount}</Text><Button label={authCopy.login.create} onPress={() => navigation.navigate('Register')} variant="ghost" size="sm" /></View>
    </AuthForm>
  );
}
const styles = StyleSheet.create({ line: { marginTop: spacing.sm, alignItems: 'center', gap: spacing.xs } });
