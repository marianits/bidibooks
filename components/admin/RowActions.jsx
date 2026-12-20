import { Dropdown } from 'semantic-ui-react';
import { ModalForm } from 'components/Modal';
import ConfirmDelete from './ConfirmDelete';

// The "⋮" menu of a table row: optional edit form and a delete confirmation.
export default function RowActions({ name, editHeader, renderEdit, deleteEndpoint, onChanged }) {
  return (
    <Dropdown icon='ellipsis vertical' className='icon' button floating direction='left'>
      <Dropdown.Menu>
        {renderEdit && (
          <ModalForm header={editHeader} trigger={<Dropdown.Item icon='edit' text='Editar' />}>
            {(close) => renderEdit(() => { onChanged(); close(); }, close)}
          </ModalForm>
        )}
        <ModalForm header='Confirmar eliminación' trigger={<Dropdown.Item icon='trash' text='Eliminar' />}>
          {(close) => (
            <ConfirmDelete
              endpoint={deleteEndpoint}
              name={name}
              onDeleted={() => { onChanged(); close(); }}
              onCancel={close}
            />
          )}
        </ModalForm>
      </Dropdown.Menu>
    </Dropdown>
  );
}
