import { useQuery } from 'react-query';
import Axios from 'axios';
import Link from 'next/link';
import { Button, Table } from 'semantic-ui-react';
import AdminList from 'components/admin/AdminList';
import RowActions from 'components/admin/RowActions';
import { bookGenres } from 'lib/genres';

export default function Books() {
  const query = useQuery('books', () => Axios.get('/api/books').then((res) => res.data));

  return (
    <AdminList
      title='Libros'
      query={query}
      columns={['Título', 'Autores', 'Géneros', 'Vista previa']}
      emptyText='Todavía no hay libros. Sube el primero con «Nuevo libro».'
      newButton={(
        <Link href='/admin/books/new'>
          <Button color='violet'>Nuevo libro</Button>
        </Link>
      )}
      renderRow={(book) => (
        <>
          <Table.Cell>
            <Link href={`/books/show/${book._id}`}>{book.nombre}</Link>
          </Table.Cell>
          <Table.Cell>{book.autores.map((a) => a.name).join(', ')}</Table.Cell>
          <Table.Cell>{bookGenres(book).join(', ')}</Table.Cell>
          <Table.Cell>
            <Link href={`/books/${book._id}`}>Leer</Link>
          </Table.Cell>
          <Table.Cell>
            <RowActions
              name={book.nombre}
              deleteEndpoint={`/api/books/${book._id}`}
              onChanged={query.refetch}
            />
          </Table.Cell>
        </>
      )}
    />
  );
}
