import { useState } from 'react';
import { useMutation } from 'react-query';
import Axios from 'axios';
import { Form, Message } from 'semantic-ui-react';
import FormActions from './FormActions';
import { errorMessage } from './errorMessage';

const NETWORKS = ['instagram', 'facebook', 'twitter'];

// Creates an author, or edits `author` when one is given.
export default function AuthorForm({ author, onSaved, onCancel }) {
  const [values, setValues] = useState({
    nombre: author?.nombre || '',
    apellidos: author?.apellidos || '',
    biografia: author?.biografia || '',
    fotoPerfil: author?.fotoPerfil || ''
  });
  const [networks, setNetworks] = useState(
    Object.fromEntries(NETWORKS.map((n) => [n, author?.redesSociales?.[n] || '']))
  );

  const mutation = useMutation(
    (data) => (author
      ? Axios.put(`/api/authors/${author._id}`, data)
      : Axios.post('/api/authors', data)),
    { onSuccess: onSaved }
  );

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });
  const handleNetwork = (e) => setNetworks({ ...networks, [e.target.name]: e.target.value.trim() });

  const handleSubmit = (e) => {
    e.preventDefault();
    // Only store the networks that were filled in.
    const redesSociales = Object.fromEntries(Object.entries(networks).filter(([, user]) => user));
    mutation.mutate({ ...values, redesSociales });
  };

  return (
    <Form onSubmit={handleSubmit} error={mutation.isError}>
      <Form.Group widths='equal'>
        <Form.Input required label='Nombre' name='nombre' value={values.nombre} onChange={handleChange} />
        <Form.Input required label='Apellidos' name='apellidos' value={values.apellidos} onChange={handleChange} />
      </Form.Group>
      <Form.TextArea label='Biografía' name='biografia' value={values.biografia} onChange={handleChange} />
      <Form.Input
        label='Foto de perfil (URL)'
        name='fotoPerfil'
        type='url'
        placeholder='https://…'
        value={values.fotoPerfil}
        onChange={handleChange}
      />
      <Form.Group widths='equal'>
        {NETWORKS.map((network) => (
          <Form.Input
            key={network}
            label={network[0].toUpperCase() + network.slice(1)}
            icon={network}
            iconPosition='left'
            placeholder='usuario'
            name={network}
            value={networks[network]}
            onChange={handleNetwork}
          />
        ))}
      </Form.Group>
      <Message error content={errorMessage(mutation.error)} />
      <FormActions loading={mutation.isLoading} onCancel={onCancel} />
    </Form>
  );
}
