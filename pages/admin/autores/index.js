import { useQuery } from 'react-query';
import Axios from 'axios';
import Link from 'next/link';
import { Button, Table } from 'semantic-ui-react';
import { ModalForm } from 'components/Modal';
import AdminList from 'components/admin/AdminList';
import AuthorForm from 'components/admin/AuthorForm';
import RowActions from 'components/admin/RowActions';

export default function Authors() {
  const query = useQuery('authors', () => Axios.get('/api/authors').then((res) => res.data));
  const { refetch } = query;

  return (
    <AdminList
      title='Autores'
      query={query}
      columns={['Apellidos', 'Nombre']}
      emptyText='Todavía no hay autores.'
      newButton={(
        <ModalForm header='Nuevo autor' trigger={<Button color='violet'>Nuevo autor</Button>}>
          {(close) => <AuthorForm onSaved={() => { refetch(); close(); }} onCancel={close} />}
        </ModalForm>
      )}
      renderRow={(author) => (
        <>
          <Table.Cell>
            <Link href={`/authors/${author._id}`}>{author.apellidos}</Link>
          </Table.Cell>
          <Table.Cell>{author.nombre}</Table.Cell>
          <Table.Cell>
            <RowActions
              name={`${author.nombre} ${author.apellidos}`}
              editHeader='Editar autor'
              renderEdit={(saved, close) => <AuthorForm author={author} onSaved={saved} onCancel={close} />}
              deleteEndpoint={`/api/authors/${author._id}`}
              onChanged={refetch}
            />
          </Table.Cell>
        </>
      )}
    />
  );
}
