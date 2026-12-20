// Older books stored several genres as one comma-separated string.
// Safe to import from the browser (no database code here).
export const bookGenres = (book) =>
  (book.categorias || [])
    .flatMap((genre) => String(genre).split(','))
    .map((genre) => genre.trim())
    .filter(Boolean);
