import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text, TextField } from '@/shared/components';
import { colors, spacing } from '@/shared/theme';
import { setAuthenticated } from '@/shared/store/session';
import type { AuthStackScreenProps } from '@/navigation/types';
import { authCopy } from '../copy';
import { AuthForm } from '../components/AuthForm';

export function RegisterScreen({ navigation }: AuthStackScreenProps<'Register'>) {
  const [name, setName] = useState(''); const [phone, setPhone] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState('');
  const submit = () => { if (!name.trim() || phone.trim().length < 7 || password.length < 6) { setError(authCopy.register.invalid); return; } setAuthenticated(true); };
  return (
    <AuthForm title={authCopy.register.title} body={authCopy.register.body}>
      <TextField label={authCopy.register.name} value={name} onChangeText={(v) => { setName(v); setError(''); }} autoCapitalize="words" icon="person-outline" />
      <TextField label={authCopy.register.phone} value={phone} onChangeText={(v) => { setPhone(v); setError(''); }} keyboardType="phone-pad" autoComplete="tel" icon="call-outline" />
      <TextField label={authCopy.register.email} value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" icon="mail-outline" />
      <TextField label={authCopy.register.password} value={password} onChangeText={(v) => { setPassword(v); setError(''); }} secureTextEntry hint={authCopy.register.passwordHint} error={error || undefined} autoComplete="new-password" icon="lock-closed-outline" />
      <Text variant="caption" color={colors.textMuted}>{authCopy.register.consent}</Text>
      <Button label={authCopy.register.submit} onPress={submit} fullWidth />
      <View style={styles.line}><Text variant="caption" color={colors.textMuted}>{authCopy.register.haveAccount}</Text><Button label={authCopy.register.login} onPress={() => navigation.navigate('Login')} variant="ghost" size="sm" /></View>
    </AuthForm>
  );
}
const styles = StyleSheet.create({ line: { alignItems: 'center', gap: spacing.xs } });
