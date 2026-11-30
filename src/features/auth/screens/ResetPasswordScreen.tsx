import { useState } from 'react';
import { Button, TextField } from '@/shared/components';
import type { AuthStackScreenProps } from '@/navigation/types';
import { authCopy } from '../copy';
import { AuthForm } from '../components/AuthForm';

export function ResetPasswordScreen({ navigation }: AuthStackScreenProps<'ResetPassword'>) {
  const [password, setPassword] = useState(''); const [confirm, setConfirm] = useState(''); const [error, setError] = useState(''); const [saved, setSaved] = useState(false);
  if (saved) return <AuthForm title={authCopy.reset.successTitle} body={authCopy.reset.successBody}><Button label={authCopy.reset.login} onPress={() => navigation.navigate('Login')} fullWidth /></AuthForm>;
  const submit = () => { if (password.length < 6 || password !== confirm) { setError(authCopy.reset.mismatch); return; } setSaved(true); };
  return (
    <AuthForm title={authCopy.reset.title} body={authCopy.reset.body}>
      <TextField label={authCopy.reset.password} value={password} onChangeText={(v) => { setPassword(v); setError(''); }} secureTextEntry autoComplete="new-password" icon="lock-closed-outline" />
      <TextField label={authCopy.reset.confirm} value={confirm} onChangeText={(v) => { setConfirm(v); setError(''); }} secureTextEntry error={error || undefined} autoComplete="new-password" icon="lock-closed-outline" />
      <Button label={authCopy.reset.submit} onPress={submit} fullWidth />
    </AuthForm>
  );
}
