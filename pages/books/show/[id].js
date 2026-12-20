import { useState } from 'react';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { Button, Grid, Header, Label, Message } from 'semantic-ui-react';
import { startCheckout } from 'lib/checkout';
import InfoImage from 'components/InfoImage';
import InfoHeader from 'components/InfoHeader';
import { bookGenres, getBook, getPurchase } from 'lib/data';
import { getSession } from 'lib/auth';

export default function BookInformation({ book, isLoggedIn, owned }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePayment = async () => {
    if (!isLoggedIn) return signIn(undefined, { callbackUrl: window.location.pathname });
    setError('');
    setLoading(true);
    try {
      await startCheckout(book._id);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <Grid stackable columns={2}>
      <Grid.Column width={4}>
        <InfoImage imageURL={book.imageURL} />
        <div className='bookActions' style={{ margin: '1.6rem auto 2.4rem auto', display: 'flex', flexDirection: 'column', maxWidth: '250px' }}>
          {owned ? (
            <Link href={`/books/${book._id}`}>
              <Button color='orange' fluid style={{ borderRadius: '3rem' }}>Leer ahora</Button>
            </Link>
          ) : (
            <>
              <Button
                color='orange'
                fluid
                style={{ borderRadius: '3rem' }}
                onClick={handlePayment}
                loading={loading}
                disabled={loading}
              >
                Comprar · 75,99 Bs
              </Button>
              {error && <Message negative size='small' content={error} />}
            </>
          )}
        </div>
      </Grid.Column>
      <Grid.Column width={11}>
        <InfoHeader header={book.nombre} />
        <div className='bookMetaDataSection'>
          {book.autores.map(autor => (
            <Link key={autor.id} href={`/authors/${autor.id}`}>
              <Header
                as='h3'
                style={{
                  fontFamily: 'Copernicus,"Libre Baskerville",Georgia,serif',
                  fontWeight: '400',
                  margin: '1.2rem 0'
                }}
              >
                {autor.name}
              </Header>
            </Link>
          ))}

          <div className='bookDetails'>
            <span
              style={{ font: '400 1.2rem/1.4375 "Proxima Nova",Montserrat,Arial,sans-serif', marginTop: '10px' }}
            >
              {book.descripcion}
            </span>
          </div>
          <Label.Group style={{ marginTop: '10px' }}>
            {book.categorias.map(c => (
              <Label key={c}>{c}</Label>
            ))}
          </Label.Group>
        </div>
      </Grid.Column>
    </Grid>
  );
}

export const getServerSideProps = async (ctx) => {
  const book = await getBook(ctx.query.id);
  if (!book) return { notFound: true };
  const session = await getSession(ctx.req, ctx.res);
  const userId = session?.user?.userId;
  const owned = Boolean(userId && (await getPurchase(userId, book._id)));
  return {
    props: {
      // Only what the page shows: the ePub file URL is never sent to the browser here.
      book: {
        _id: book._id,
        nombre: book.nombre,
        descripcion: book.descripcion || '',
        imageURL: book.imageURL || '',
        autores: book.autores || [],
        categorias: bookGenres(book)
      },
      isLoggedIn: Boolean(userId),
      owned
    }
  };
};
