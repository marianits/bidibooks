import Link from 'next/link';
import BookCover from './BookCover';

// One genre of the catalog: a heading and a responsive grid of book cards.
export default function BookGrid({ genre, books }) {
  return (
    <section className='genre'>
      <h2>{genre}</h2>
      <div className='book-grid'>
        {books.map((book) => (
          <Link key={book._id} href={`/books/show/${book._id}`} className='book-card'>
            <BookCover book={book} />
            <div className='book-card__title'>{book.nombre}</div>
            {book.autores?.length > 0 && (
              <div className='book-card__author'>{book.autores.map((a) => a.name).join(', ')}</div>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
