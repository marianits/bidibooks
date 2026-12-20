import { useState } from 'react';
import { Dropdown, Modal } from 'semantic-ui-react';
import ConfirmDelete from './ConfirmDelete';

// The "⋮" menu of a table row: optional edit form and a delete confirmation.
// The modals are rendered next to the dropdown, not inside it: inside, every
// key press bubbled up to the Dropdown, which swallowed the space bar.
export default function RowActions({ name, editHeader, renderEdit, deleteEndpoint, onChanged }) {
  const [open, setOpen] = useState(null); // 'edit' | 'delete' | null
  const close = () => setOpen(null);
  const changed = () => {
    onChanged();
    close();
  };

  return (
    <>
      <Dropdown icon='ellipsis vertical' className='icon' button floating direction='left' aria-label={`Acciones para ${name}`}>
        <Dropdown.Menu>
          {renderEdit && <Dropdown.Item icon='edit' text='Editar' onClick={() => setOpen('edit')} />}
          <Dropdown.Item icon='trash' text='Eliminar' onClick={() => setOpen('delete')} />
        </Dropdown.Menu>
      </Dropdown>

      {renderEdit && (
        <Modal open={open === 'edit'} onClose={close} size='small'>
          <Modal.Header>{editHeader}</Modal.Header>
          <Modal.Content>{open === 'edit' && renderEdit(changed, close)}</Modal.Content>
        </Modal>
      )}

      <Modal open={open === 'delete'} onClose={close} size='tiny'>
        <Modal.Header>Confirmar eliminación</Modal.Header>
        <Modal.Content>
          {open === 'delete' && (
            <ConfirmDelete endpoint={deleteEndpoint} name={name} onDeleted={changed} onCancel={close} />
          )}
        </Modal.Content>
      </Modal>
    </>
  );
}
