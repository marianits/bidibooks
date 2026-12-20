import { dbConnect } from 'utils/mongoose';
import User from 'models/User';
import { requireAuth } from 'lib/auth';
import { methodNotAllowed, pick, sendError } from 'lib/api';
import { isObjectId } from 'lib/data';

// Admin-only user management. Passwords are not editable here: they must go
// through User#save so that they get hashed.
export default async function handler(req, res) {
  const { id } = req.query;
  if (!isObjectId(id)) return res.status(404).json({ error: 'Usuario no encontrado' });

  try {
    if (!(await requireAuth(req, res, { admin: true }))) return;
    await dbConnect();
    switch (req.method) {
      case 'GET': {
        const user = await User.findById(id);
        if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
        return res.status(200).json(user);
      }
      case 'PUT': {
        const user = await User.findByIdAndUpdate(id, pick(req.body, ['username', 'email', 'role']), { new: true, runValidators: true });
        if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
        return res.status(200).json(user);
      }
      case 'DELETE': {
        const user = await User.findByIdAndDelete(id);
        if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
        return res.status(204).end();
      }
      default:
        return methodNotAllowed(res, ['GET', 'PUT', 'DELETE']);
    }
  } catch (error) {
    return sendError(res, error);
  }
}
