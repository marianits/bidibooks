import { dbConnect } from 'utils/mongoose';
import Author from 'models/Author';
import { requireAuth } from 'lib/auth';
import { methodNotAllowed, pick, sendError } from 'lib/api';

const FIELDS = ['nombre', 'apellidos', 'biografia', 'sitioWeb', 'redesSociales', 'fotoPerfil'];

export default async function handler(req, res) {
  try {
    await dbConnect();
    switch (req.method) {
      case 'GET':
        return res.status(200).json(await Author.find().sort({ apellidos: 1 }));
      case 'POST': {
        if (!(await requireAuth(req, res, { admin: true }))) return;
        const saved = await new Author(pick(req.body, FIELDS)).save();
        return res.status(201).json(saved);
      }
      default:
        return methodNotAllowed(res, ['GET', 'POST']);
    }
  } catch (error) {
    return sendError(res, error);
  }
}
