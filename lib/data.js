// Server-only data access shared by API routes and getServerSideProps.
// Pages call these directly instead of fetching their own API over HTTP.
import { dbConnect, toPlain } from 'utils/mongoose';
import Author from 'models/Author';
import Book from 'models/Book';
import Category from 'models/Category';
import Compra from 'models/Compra';

export const isObjectId = (id) => typeof id === 'string' && /^[a-f\d]{24}$/i.test(id);

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Older books stored several genres as one comma-separated string.
export const bookGenres = (book) =>
  (book.categorias || [])
    .flatMap((genre) => String(genre).split(','))
    .map((genre) => genre.trim())
    .filter(Boolean);

export async function getBooksByCategory() {
  await dbConnect();
  const [categories, books] = await Promise.all([
    Category.find().sort({ nombre: 1 }).lean(),
    Book.find().sort({ createdAt: -1 }).lean()
  ]);
  const grouped = {};
  for (const { nombre } of categories) {
    const inGenre = books.filter((book) => bookGenres(book).includes(nombre));
    if (inGenre.length) grouped[nombre] = inGenre;
  }
  return toPlain(grouped);
}

export async function searchBooks(query = '') {
  await dbConnect();
  const text = String(query).trim().slice(0, 100);
  if (!text) return [];
  const pattern = new RegExp(escapeRegExp(text), 'i');
  const books = await Book.find({
    $or: [{ nombre: pattern }, { 'autores.name': pattern }]
  }).lean();
  return toPlain(books);
}

export async function getBook(id) {
  if (!isObjectId(id)) return null;
  await dbConnect();
  return toPlain(await Book.findById(id).lean());
}

// Includes the ePub URL. Only call this after checking that the user may read the book.
export async function getBookWithFile(id) {
  if (!isObjectId(id)) return null;
  await dbConnect();
  return toPlain(await Book.findById(id).select('+fileURL').lean());
}

export async function getAuthors() {
  await dbConnect();
  return toPlain(await Author.find().sort({ apellidos: 1 }).lean());
}

export async function getAuthor(id) {
  if (!isObjectId(id)) return null;
  await dbConnect();
  return toPlain(await Author.findById(id).lean());
}

export async function getCategories() {
  await dbConnect();
  return toPlain(await Category.find().sort({ nombre: 1 }).lean());
}

export async function getUserBooks(userId) {
  if (!isObjectId(userId)) return [];
  await dbConnect();
  const compras = await Compra.find({ usuarioId: userId }).sort({ updatedAt: -1 }).lean();
  const books = await Book.find({ _id: { $in: compras.map((c) => c.libroId) } }).lean();
  // Keep the order of the most recently read purchase.
  const byId = new Map(books.map((book) => [book._id.toString(), book]));
  const seen = new Set();
  return toPlain(compras
    .map((c) => byId.get(String(c.libroId)))
    .filter((book) => book && !seen.has(book._id.toString()) && seen.add(book._id.toString())));
}

// Creates the purchase only if the user does not own the book yet, so a
// reloaded success page or a double click cannot create duplicates.
export async function recordPurchase(userId, bookId) {
  if (!isObjectId(userId) || !isObjectId(bookId)) return null;
  await dbConnect();
  const compra = await Compra.findOneAndUpdate(
    { usuarioId: userId, libroId: bookId },
    { $setOnInsert: { usuarioId: userId, libroId: bookId, fechaCompra: new Date() } },
    { upsert: true, new: true }
  ).lean();
  return toPlain(compra);
}

export async function getPurchase(userId, bookId) {
  if (!isObjectId(userId) || !isObjectId(bookId)) return null;
  await dbConnect();
  return toPlain(await Compra.findOne({ usuarioId: userId, libroId: bookId }).lean());
}
