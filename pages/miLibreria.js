import { Segment } from 'semantic-ui-react';
import { useRouter } from "next/router";
import BookRow from 'components/BookRow';
import CentralHeader from 'components/CentralHeader';
import NoBooks from 'components/noBooks';
import { getUserBooks } from 'lib/data';
import { requirePageAuth } from 'lib/auth';

export default function MiLibreria({ books }) {
  const router = useRouter();

  const goToBook = async (bookId) => {
    await router.push({ pathname: `/books/${bookId}` });
  };

  return (
    <>
      {books.length > 0 ? (
      <Segment basic>
      <CentralHeader header='Mis Libros'/>
      <div className='row' style={{display: 'flex', flexWrap: 'wrap', marginRight: '-15px', marginLeft: '-15px'}}>
        {books.map(book => {
          return(
            <>
              <ul style={{background: 'transparent', border: '0', paddingBottom: '15px', listStyleType: 'none', flex: '0 0 100%', maxWidth: '100%'}}>
                <BookRow
                  srcImage={book.imageURL}
                  title={book.nombre}
                  description={book.descripcion}
                  bookId={book._id}
                  number='1'
                  buttonOne='Continuar Leyendo'
                  buttonOneF={goToBook}
                  buttonTwo='Volver a Empezar'
                  avance='73%'
                />
              </ul>
            </>
          )
        })}
      </div>
    </Segment>) : (
      <NoBooks />)}
    </>
  )
}

export const getServerSideProps = async (ctx) => {
  const { session, redirect } = await requirePageAuth(ctx);
  if (redirect) return { redirect };
  const books = await getUserBooks(session.user.userId);
  return { props: { books } };
};
