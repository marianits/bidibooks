import fs from 'fs';
import crypto from 'crypto';
import formidable from 'formidable';
import Stripe from 'stripe';
import { dbConnect } from 'utils/mongoose';
import uploadHandler from 'utils/backblaze';
import Book from 'models/Book';
import { requireAuth } from 'lib/auth';
import { methodNotAllowed, sendError } from 'lib/api';

export const config = {
  api: {
    bodyParser: false
  }
};

const BOOK_PRICE_CENTS = 7599; // 75.99 Bs, the same price for every book for now

const parseForm = (req) => new Promise((resolve, reject) => {
  const form = new formidable.IncomingForm();
  form.parse(req, (err, fields, files) => (err ? reject(err) : resolve({ fields, files })));
});

const parseList = (value) => {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return String(value).split(',').map((v) => v.trim()).filter(Boolean);
  }
};

// Files are stored under a random id so that two books with the same title
// cannot overwrite each other in the bucket.
const uploadFile = async (file, prefix) => {
  const ext = file.name.substring(file.name.lastIndexOf('.') + 1).toLowerCase();
  const { url } = await uploadHandler(fs.readFileSync(file.path), file.type, `${prefix}.${ext}`);
  return url;
};

export default async function handler(req, res) {
  try {
    switch (req.method) {
      case 'GET':
        await dbConnect();
        return res.status(200).json(await Book.find().sort({ createdAt: -1 }));

      case 'POST': {
        if (!(await requireAuth(req, res, { admin: true }))) return;
        await dbConnect();

        const { fields, files } = await parseForm(req);
        const nombre = (fields.nombre || '').trim();
        if (!nombre) return res.status(400).json({ error: 'El título es obligatorio' });
        if (!files.file) return res.status(400).json({ error: 'Falta el archivo ePub del libro' });

        const key = crypto.randomUUID();
        const fileURL = await uploadFile(files.file, `books/${key}`);
        const imageURL = files.imageFile ? await uploadFile(files.imageFile, `covers/${key}`) : '';

        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
        const { default_price } = await stripe.products.create({
          name: nombre,
          description: fields.descripcion || undefined,
          images: imageURL ? [imageURL] : undefined,
          default_price_data: {
            currency: 'bob',
            unit_amount: BOOK_PRICE_CENTS,
          }
        });

        const book = await new Book({
          nombre,
          descripcion: fields.descripcion || '',
          categorias: parseList(fields.categorias),
          autores: parseList(fields.autores),
          fileURL,
          imageURL,
          stripeId: default_price
        }).save();
        return res.status(201).json(book);
      }

      default:
        return methodNotAllowed(res, ['GET', 'POST']);
    }
  } catch (error) {
    return sendError(res, error);
  }
}
