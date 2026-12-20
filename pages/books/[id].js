import Reader from 'components/Reader';
import { requirePageAuth } from 'lib/auth';
import { getBookWithFile, getPurchase } from 'lib/data';

export default function ReadBook({ book, compra, restart }) {
  const saveLocation = (location) => {
    if (!compra) return; // admins previewing a book they did not buy
    fetch(`/api/compras/${compra._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ location }),
    }).catch(() => {}); // losing one position update is harmless
  };

  return (
    <Reader
      title={book.nombre}
      url={book.fileURL}
      initialLocation={restart ? null : compra?.location || null}
      onLocationChange={saveLocation}
      backHref={compra ? '/miLibreria' : '/admin/books'}
    />
  );
}

// Only buyers (and admins) get the file URL; everyone else is sent to the
// book's page, where they can buy it.
export const getServerSideProps = async (ctx) => {
  const { session, redirect } = await requirePageAuth(ctx);
  if (redirect) return { redirect };

  const book = await getBookWithFile(ctx.query.id);
  if (!book) return { notFound: true };

  const compra = await getPurchase(session.user.userId, book._id);
  if (!compra && session.user.role !== 'admin') {
    return { redirect: { destination: `/books/show/${book._id}`, permanent: false } };
  }

  return {
    props: {
      book: { _id: book._id, nombre: book.nombre, fileURL: book.fileURL },
      compra: compra ? { _id: compra._id, location: compra.location || null } : null,
      restart: ctx.query.restart === '1'
    }
  };
};
