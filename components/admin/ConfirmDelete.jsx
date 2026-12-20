import { useMutation } from 'react-query';
import Axios from 'axios';
import { Message } from 'semantic-ui-react';
import FormActions from './FormActions';
import { errorMessage } from './errorMessage';

// Deletes `endpoint` (e.g. /api/authors/123) after confirmation.
export default function ConfirmDelete({ endpoint, name, onDeleted, onCancel }) {
  const mutation = useMutation(() => Axios.delete(endpoint), { onSuccess: onDeleted });

  return (
    <>
      <p>¿Seguro que quieres eliminar <strong>{name}</strong>? Esta acción no se puede deshacer.</p>
      {mutation.isError && <Message negative content={errorMessage(mutation.error)} />}
      <FormActions
        confirmText='Eliminar'
        confirmColor='red'
        loading={mutation.isLoading}
        onConfirm={() => mutation.mutate()}
        onCancel={onCancel}
      />
    </>
  );
}
