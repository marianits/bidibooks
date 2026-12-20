// Book cover with a typographic fallback for books uploaded without an image.
export default function BookCover({ book, className = '' }) {
  if (book.imageURL) {
    // eslint-disable-next-line @next/next/no-img-element -- covers come from any storage host
    return <img className={`book-cover ${className}`} src={book.imageURL} alt={`Portada de ${book.nombre}`} loading='lazy' />;
  }
  return (
    <div className={`book-cover book-cover--empty ${className}`} role='img' aria-label={`Portada de ${book.nombre}`}>
      <span>{book.nombre}</span>
    </div>
  );
}
