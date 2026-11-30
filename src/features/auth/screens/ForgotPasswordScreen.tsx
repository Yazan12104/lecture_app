import { useState } from 'react';
import { Button, TextField } from '@/shared/components';
import type { AuthStackScreenProps } from '@/navigation/types';
import { authCopy } from '../copy';
import { AuthForm } from '../components/AuthForm';

export function ForgotPasswordScreen({ navigation }: AuthStackScreenProps<'ForgotPassword'>) {
  const [phone, setPhone] = useState(''); const [sent, setSent] = useState(false); const [error, setError] = useState('');
  if (sent) return <AuthForm title={authCopy.forgot.sentTitle} body={authCopy.forgot.sentBody}><Button label={authCopy.forgot.continue} onPress={() => navigation.navigate('ResetPassword')} fullWidth /></AuthForm>;
  return (
    <AuthForm title={authCopy.forgot.title} body={authCopy.forgot.body}>
      <TextField label={authCopy.forgot.phone} value={phone} onChangeText={(v) => { setPhone(v); setError(''); }} keyboardType="phone-pad" autoComplete="tel" error={error || undefined} icon="call-outline" />
      <Button label={authCopy.forgot.submit} onPress={() => phone.trim().length >= 7 ? setSent(true) : setError(authCopy.forgot.invalid)} fullWidth />
    </AuthForm>
  );
}
