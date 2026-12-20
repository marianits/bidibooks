import { dbConnect } from 'utils/mongoose';
import Compra from 'models/Compra';
import { requireAuth } from 'lib/auth';
import { methodNotAllowed, sendError } from 'lib/api';
import { isObjectId } from 'lib/data';

// A user can read their own purchase and save their reading position in it.
export default async function handler(req, res) {
  const { id } = req.query;
  if (!isObjectId(id)) return res.status(404).json({ error: 'Compra no encontrada' });

  try {
    const session = await requireAuth(req, res);
    if (!session) return;
    await dbConnect();

    const compra = await Compra.findById(id);
    const isOwner = compra && String(compra.usuarioId) === session.user.userId;
    if (!compra || (!isOwner && session.user.role !== 'admin')) {
      return res.status(404).json({ error: 'Compra no encontrada' });
    }

    switch (req.method) {
      case 'GET':
        return res.status(200).json(compra);
      case 'PUT': {
        if (!isOwner) return res.status(403).json({ error: 'No tienes permiso para esta acción' });
        const { location } = req.body || {};
        if (location !== null && (typeof location !== 'string' || location.length > 500)) {
          return res.status(400).json({ error: 'Posición de lectura no válida' });
        }
        compra.location = location;
        await compra.save();
        return res.status(200).json(compra);
      }
      default:
        return methodNotAllowed(res, ['GET', 'PUT']);
    }
  } catch (error) {
    return sendError(res, error);
  }
}
