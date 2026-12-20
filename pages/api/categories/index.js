import { dbConnect } from 'utils/mongoose';
import Category from 'models/Category';
import { requireAuth } from 'lib/auth';
import { methodNotAllowed, pick, sendError } from 'lib/api';

const FIELDS = ['nombre', 'descripcion'];

export default async function handler(req, res) {
  try {
    await dbConnect();
    switch (req.method) {
      case 'GET':
        return res.status(200).json(await Category.find().sort({ nombre: 1 }));
      case 'POST': {
        if (!(await requireAuth(req, res, { admin: true }))) return;
        const saved = await new Category(pick(req.body, FIELDS)).save();
        return res.status(201).json(saved);
      }
      default:
        return methodNotAllowed(res, ['GET', 'POST']);
    }
  } catch (error) {
    return sendError(res, error);
  }
}
