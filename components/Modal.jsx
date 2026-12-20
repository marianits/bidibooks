import { useState } from 'react';
import { Modal } from 'semantic-ui-react';

// A modal opened by `trigger`. `children` is a function that receives
// `close`, so the form inside can close its own modal when it is done.
export function ModalForm({ header, trigger, children }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Modal
      onClose={close}
      onOpen={() => setOpen(true)}
      open={open}
      trigger={trigger}
      size='small'
    >
      <Modal.Header>{header}</Modal.Header>
      <Modal.Content>
        {open && children(close)}
      </Modal.Content>
    </Modal>
  );
}
