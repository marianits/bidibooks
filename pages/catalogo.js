import { Button, Header, Icon, Segment } from 'semantic-ui-react';
import BookGrid from 'components/BookGrid';
import BookCover from 'components/BookCover';
import { getBooksByCategory } from 'lib/data';

const FEATURES = [
  { icon: 'search', title: 'Descubre', text: 'Explora el catálogo por géneros o busca por título y autor.' },
  { icon: 'lock', title: 'Compra segura', text: 'El pago se hace con Stripe; nunca guardamos los datos de tu tarjeta.' },
  { icon: 'tablet alternate', title: 'Lee al instante', text: 'Abre tus libros en el navegador y retoma la lectura donde la dejaste.' },
];

export default function Catalog({ books }) {
  const genres = Object.keys(books);
  // Up to three distinct books for the hero, newest first.
  const featured = [...new Map(Object.values(books).flat().map((b) => [b._id, b])).values()].slice(0, 3);

  return (
    <>
      <section className='hero'>
        <div>
          <h1>Tu próxima gran lectura empieza aquí</h1>
          <p>
            BidiBooks es una librería digital: elige un libro, cómpralo en un par de clics
            y empieza a leerlo en tu navegador, sin descargas ni aplicaciones. Tu progreso
            se guarda solo, para que sigas leyendo desde cualquier dispositivo.
          </p>
          {genres.length > 0 && (
            <Button as='a' href='#generos' size='large' className='btn-accent'>
              Explorar géneros
            </Button>
          )}
        </div>
        {featured.length > 0 && (
          <div className='hero__covers' aria-hidden='true' style={{ gridTemplateColumns: `repeat(${featured.length}, minmax(0, 160px))` }}>
            {featured.map((book) => <BookCover key={book._id} book={book} />)}
          </div>
        )}
      </section>

      <div id='generos'>
        {genres.length === 0 ? (
          <Segment placeholder textAlign='center'>
            <Header icon>
              <Icon name='book' />
              El catálogo todavía está vacío
              <Header.Subheader>Vuelve pronto: estamos preparando los primeros libros.</Header.Subheader>
            </Header>
          </Segment>
        ) : (
          genres.map((genre) => <BookGrid key={genre} genre={genre} books={books[genre]} />)
        )}
      </div>

      <section className='features'>
        {FEATURES.map(({ icon, title, text }) => (
          <div key={title}>
            <Icon name={icon} size='big' style={{ color: 'var(--accent)' }} />
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </section>
    </>
  );
}

export const getServerSideProps = async () => {
  const books = await getBooksByCategory();
  return { props: { books } };
};
