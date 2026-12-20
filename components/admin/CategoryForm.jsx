import { useState } from 'react';
import { useMutation } from 'react-query';
import Axios from 'axios';
import { Form, Message } from 'semantic-ui-react';
import FormActions from './FormActions';
import { errorMessage } from './errorMessage';

// Creates a genre, or edits `category` when one is given.
export default function CategoryForm({ category, onSaved, onCancel }) {
  const [values, setValues] = useState({
    nombre: category?.nombre || '',
    descripcion: category?.descripcion || ''
  });

  const mutation = useMutation(
    (data) => (category
      ? Axios.put(`/api/categories/${category._id}`, data)
      : Axios.post('/api/categories', data)),
    { onSuccess: onSaved }
  );

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(values);
  };

  return (
    <Form onSubmit={handleSubmit} error={mutation.isError}>
      <Form.Input
        required
        label='Nombre'
        name='nombre'
        placeholder='Ej.: Ciencia ficción'
        value={values.nombre}
        onChange={handleChange}
      />
      <Form.TextArea
        label='Descripción'
        name='descripcion'
        placeholder='Una frase que describa el género'
        value={values.descripcion}
        onChange={handleChange}
      />
      <Message error content={errorMessage(mutation.error)} />
      <FormActions loading={mutation.isLoading} onCancel={onCancel} />
    </Form>
  );
}
