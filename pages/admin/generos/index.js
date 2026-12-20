import { useQuery } from 'react-query';
import Axios from 'axios';
import { Button, Table } from 'semantic-ui-react';
import { ModalForm } from 'components/Modal';
import AdminList from 'components/admin/AdminList';
import CategoryForm from 'components/admin/CategoryForm';
import RowActions from 'components/admin/RowActions';

export default function Categories() {
  const query = useQuery('categories', () => Axios.get('/api/categories').then((res) => res.data));
  const { refetch } = query;

  return (
    <AdminList
      title='Géneros'
      query={query}
      columns={['Nombre', 'Descripción']}
      emptyText='Todavía no hay géneros.'
      newButton={(
        <ModalForm header='Nuevo género' trigger={<Button color='violet'>Nuevo género</Button>}>
          {(close) => <CategoryForm onSaved={() => { refetch(); close(); }} onCancel={close} />}
        </ModalForm>
      )}
      renderRow={(category) => (
        <>
          <Table.Cell>{category.nombre}</Table.Cell>
          <Table.Cell>{category.descripcion}</Table.Cell>
          <Table.Cell>
            <RowActions
              name={category.nombre}
              editHeader='Editar género'
              renderEdit={(saved, close) => <CategoryForm category={category} onSaved={saved} onCancel={close} />}
              deleteEndpoint={`/api/categories/${category._id}`}
              onChanged={refetch}
            />
          </Table.Cell>
        </>
      )}
    />
  );
}
