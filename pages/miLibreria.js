import BookRow from 'components/BookRow';
import CentralHeader from 'components/CentralHeader';
import NoBooks from 'components/NoBooks';
import { getUserBooks } from 'lib/data';
import { requirePageAuth } from 'lib/auth';

export default function MiLibreria({ books }) {
  if (books.length === 0) return <NoBooks />;

  return (
    <>
      <CentralHeader header='Mis libros' subheader={`${books.length} ${books.length === 1 ? 'libro' : 'libros'}`} />
      <ul className='book-list'>
        {books.map((book, index) => (
          <BookRow
            key={book._id}
            book={book}
            number={index + 1}
            actions={[
              { label: 'Continuar leyendo', href: `/books/${book._id}`, primary: true },
              { label: 'Volver a empezar', href: `/books/${book._id}?restart=1` }
            ]}
          />
        ))}
      </ul>
    </>
  );
}

export const getServerSideProps = async (ctx) => {
  const { session, redirect } = await requirePageAuth(ctx);
  if (redirect) return { redirect };
  const books = await getUserBooks(session.user.userId);
  return { props: { books } };
};
