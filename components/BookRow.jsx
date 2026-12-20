import Link from 'next/link';
import { Button } from 'semantic-ui-react';
import BookCover from './BookCover';

// One book in a numbered list (search results, my library).
// actions: [{ label, href, primary }]
export default function BookRow({ book, number, actions = [] }) {
  const authors = (book.autores || []).map((a) => a.name).join(', ');

  return (
    <li className='book-row'>
      <div className='book-row__cover'>
        <BookCover book={book} />
        {number && <span className='book-row__number'>{number}</span>}
      </div>
      <div className='book-row__details'>
        <h2 className='book-row__title'>
          <Link href={`/books/show/${book._id}`}>{book.nombre}</Link>
        </h2>
        {authors && <p className='book-row__author'>{authors}</p>}
        {book.descripcion && <p className='book-row__description'>{book.descripcion}</p>}
      </div>
      {actions.length > 0 && (
        <div className='book-row__actions'>
          {actions.map(({ label, href, primary }) => (
            <Link key={label} href={href}>
              <Button fluid className={primary ? 'btn-accent' : 'btn-accent-outline'}>{label}</Button>
            </Link>
          ))}
        </div>
      )}
    </li>
  );
}
