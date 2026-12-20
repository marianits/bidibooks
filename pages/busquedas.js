import Link from 'next/link';
import { Button, Header, Icon, Segment } from 'semantic-ui-react';
import BookRow from 'components/BookRow';
import CentralHeader from 'components/CentralHeader';
import { searchBooks } from 'lib/data';

export default function Busquedas({ books, selector }) {
  if (books.length === 0) {
    return (
      <Segment placeholder textAlign='center' basic>
        <Header icon>
          <Icon name='search' />
          {selector ? `No encontramos libros para «${selector}»` : 'Escribe un título o un autor para buscar'}
          <Header.Subheader>Prueba con otra palabra o explora el catálogo por géneros.</Header.Subheader>
        </Header>
        <Link href='/catalogo'>
          <Button className='btn-accent'>Ver el catálogo</Button>
        </Link>
      </Segment>
    );
  }

  return (
    <>
      <CentralHeader
        header={`${books.length} ${books.length === 1 ? 'resultado' : 'resultados'}`}
        subheader={`para «${selector}»`}
      />
      <ul className='book-list'>
        {books.map((book, index) => (
          <BookRow
            key={book._id}
            book={book}
            number={index + 1}
            actions={[{ label: 'Ver libro', href: `/books/show/${book._id}`, primary: true }]}
          />
        ))}
      </ul>
    </>
  );
}

export const getServerSideProps = async ({ query }) => {
  const selector = typeof query.selector === 'string' ? query.selector : '';
  const books = await searchBooks(selector);
  return { props: { books, selector } };
};
