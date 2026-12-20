import { dbConnect } from 'utils/mongoose';
import Book from 'models/Book';
import { requireAuth } from 'lib/auth';
import { methodNotAllowed, sendError } from 'lib/api';
import { isObjectId } from 'lib/data';

export default async function handler(req, res) {
  const { id } = req.query;
  if (!isObjectId(id)) return res.status(404).json({ error: 'Libro no encontrado' });

  try {
    await dbConnect();
    switch (req.method) {
      case 'GET': {
        const book = await Book.findById(id);
        if (!book) return res.status(404).json({ error: 'Libro no encontrado' });
        return res.status(200).json(book);
      }
      case 'DELETE': {
        if (!(await requireAuth(req, res, { admin: true }))) return;
        const book = await Book.findByIdAndDelete(id);
        if (!book) return res.status(404).json({ error: 'Libro no encontrado' });
        return res.status(204).end();
      }
      default:
        return methodNotAllowed(res, ['GET', 'DELETE']);
    }
  } catch (error) {
    return sendError(res, error);
  }
}
