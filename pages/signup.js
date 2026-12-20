import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Button, Form, Message } from 'semantic-ui-react';
import AuthCard from 'components/AuthCard';

const EMPTY = { username: '', email: '', password: '', confirmPassword: '' };

export default function SignUp() {
  const router = useRouter();
  const [values, setValues] = useState(EMPTY);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (values.password !== values.confirmPassword) return setError('Las contraseñas no coinciden.');
    if (!acceptedTerms) return setError('Debes aceptar los términos y condiciones.');

    setLoading(true);
    try {
      const { username, email, password } = values;
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'No se pudo crear la cuenta.');
      }
      await router.push('/login?registered=1');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title='Únete a BidiBooks'
      subtitle='Sé parte de la comunidad de lectores, todos conectados por el poder de una historia.'
      footer={<>¿Ya tienes cuenta? <Link href='/login'>Inicia sesión</Link></>}
    >
      <Form onSubmit={handleSubmit} error={Boolean(error)}>
        <Form.Input
          label='Nombre de usuario'
          name='username'
          autoComplete='username'
          required
          value={values.username}
          onChange={handleChange}
        />
        <Form.Input
          label='Email'
          name='email'
          type='email'
          autoComplete='email'
          required
          value={values.email}
          onChange={handleChange}
        />
        <Form.Input
          label='Contraseña'
          name='password'
          type='password'
          autoComplete='new-password'
          required
          value={values.password}
          onChange={handleChange}
        />
        <p className='form-hint'>
          Mínimo 8 caracteres, con mayúsculas, minúsculas, un número y un símbolo (@$!%*?&).
        </p>
        <Form.Input
          label='Confirmar contraseña'
          name='confirmPassword'
          type='password'
          autoComplete='new-password'
          required
          value={values.confirmPassword}
          onChange={handleChange}
        />
        <Form.Checkbox
          label='Acepto los términos y condiciones'
          checked={acceptedTerms}
          onChange={(e, { checked }) => setAcceptedTerms(checked)}
        />
        <Message error content={error} />
        <Button type='submit' color='orange' fluid size='large' loading={loading} disabled={loading}>
          Crear cuenta
        </Button>
      </Form>
    </AuthCard>
  );
}
