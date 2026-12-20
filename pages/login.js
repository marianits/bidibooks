import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { signIn } from 'next-auth/react';
import { Button, Form, Message } from 'semantic-ui-react';
import AuthCard from 'components/AuthCard';
import { safeRedirect } from 'lib/safeRedirect';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const justRegistered = router.query.registered === '1';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await signIn('credentials', { email, password, redirect: false });
    if (result?.ok) {
      // Full reload so every page sees the new session (and the right navbar).
      window.location.assign(safeRedirect(router.query.callbackUrl));
      return;
    }
    setError('Email o contraseña incorrectos.');
    setLoading(false);
  };

  return (
    <AuthCard
      title='Iniciar sesión'
      subtitle='Accede a tu librería y sigue leyendo donde lo dejaste.'
      footer={<>¿Todavía no tienes cuenta? <Link href='/signup'>Crear una cuenta</Link></>}
    >
      {justRegistered && <Message positive content='Cuenta creada. Ya puedes iniciar sesión.' />}
      <Form onSubmit={handleSubmit} error={Boolean(error)}>
        <Form.Input
          label='Email'
          type='email'
          autoComplete='email'
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Form.Input
          label='Contraseña'
          type='password'
          autoComplete='current-password'
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Message error content={error} />
        <Button type='submit' color='orange' fluid size='large' loading={loading} disabled={loading}>
          Entrar
        </Button>
      </Form>
    </AuthCard>
  );
}
