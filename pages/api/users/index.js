import { dbConnect } from 'utils/mongoose';
import User from 'models/User';
import { requireAuth } from 'lib/auth';
import { methodNotAllowed, pick, sendError } from 'lib/api';

export default async function handler(req, res) {
  try {
    await dbConnect();
    switch (req.method) {
      case 'GET':
        if (!(await requireAuth(req, res, { admin: true }))) return;
        return res.status(200).json(await User.find().sort({ createdAt: -1 }));
      case 'POST': {
        // Public sign-up: only these fields are accepted, so the role is always 'user'.
        const user = await new User(pick(req.body, ['username', 'email', 'password'])).save();
        return res.status(201).json(user);
      }
      default:
        return methodNotAllowed(res, ['GET', 'POST']);
    }
  } catch (error) {
    return sendError(res, error);
  }
}
