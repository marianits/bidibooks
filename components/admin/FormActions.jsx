import { Button } from 'semantic-ui-react';

export default function FormActions({ confirmText = 'Guardar', confirmColor = 'violet', loading, onConfirm, onCancel }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
      <Button type='button' basic onClick={onCancel} disabled={loading}>
        Cancelar
      </Button>
      <Button type='submit' color={confirmColor} loading={loading} disabled={loading} onClick={onConfirm}>
        {confirmText}
      </Button>
    </div>
  );
}
