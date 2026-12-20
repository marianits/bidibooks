import { dbConnect } from 'utils/mongoose';
import Compra from 'models/Compra';
import { requireAuth } from 'lib/auth';
import { methodNotAllowed, sendError } from 'lib/api';

// Admin listing of all purchases. Purchases are only created after a
// verified Stripe payment (see pages/checkout/success.js).
export default async function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
  try {
    if (!(await requireAuth(req, res, { admin: true }))) return;
    await dbConnect();
    return res.status(200).json(await Compra.find().sort({ createdAt: -1 }));
  } catch (error) {
    return sendError(res, error);
  }
}
