import { dbConnect } from 'utils/mongoose';
import Category from 'models/Category';
import { requireAuth } from 'lib/auth';
import { methodNotAllowed, pick, sendError } from 'lib/api';
import { isObjectId } from 'lib/data';

const FIELDS = ['nombre', 'descripcion'];

export default async function handler(req, res) {
  const { id } = req.query;
  if (!isObjectId(id)) return res.status(404).json({ error: 'Género no encontrado' });

  try {
    await dbConnect();
    switch (req.method) {
      case 'GET': {
        const item = await Category.findById(id);
        if (!item) return res.status(404).json({ error: 'Género no encontrado' });
        return res.status(200).json(item);
      }
      case 'PUT': {
        if (!(await requireAuth(req, res, { admin: true }))) return;
        const item = await Category.findByIdAndUpdate(id, pick(req.body, FIELDS), { new: true, runValidators: true });
        if (!item) return res.status(404).json({ error: 'Género no encontrado' });
        return res.status(200).json(item);
      }
      case 'DELETE': {
        if (!(await requireAuth(req, res, { admin: true }))) return;
        const item = await Category.findByIdAndDelete(id);
        if (!item) return res.status(404).json({ error: 'Género no encontrado' });
        return res.status(204).end();
      }
      default:
        return methodNotAllowed(res, ['GET', 'PUT', 'DELETE']);
    }
  } catch (error) {
    return sendError(res, error);
  }
}
