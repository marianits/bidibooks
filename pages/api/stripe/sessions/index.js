import Stripe from 'stripe';
import { requireAuth } from 'lib/auth';
import { methodNotAllowed, sendError } from 'lib/api';
import { getBook, getPurchase } from 'lib/data';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const baseUrl = (req) => {
  if (req.headers.origin) return req.headers.origin;
  const protocol = req.headers['x-forwarded-proto'] || 'http';
  return `${protocol}://${req.headers.host}`;
};

// Starts a Stripe Checkout session for one book. The client only sends the
// book id: the buyer comes from the session and the price from the database.
export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);

  try {
    const session = await requireAuth(req, res);
    if (!session) return;
    const { userId, email } = session.user;

    const book = await getBook(req.body?.bookId);
    if (!book) return res.status(404).json({ error: 'Libro no encontrado' });

    if (await getPurchase(userId, book._id)) {
      return res.status(200).json({ url: `/books/${book._id}` });
    }

    // Older books stored the Stripe price as default_price.
    const price = book.stripeId || book.default_price;
    if (!price) return res.status(409).json({ error: 'Este libro todavía no tiene precio' });

    const base = baseUrl(req);
    const checkout = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [{ price, quantity: 1 }],
      customer_email: email || undefined,
      client_reference_id: userId,
      metadata: { userId, bookId: book._id },
      success_url: `${base}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/books/show/${book._id}`,
    });

    return res.status(201).json({ url: checkout.url });
  } catch (error) {
    if (error?.type?.startsWith?.('Stripe')) {
      console.error(error.message);
      return res.status(502).json({ error: 'No se pudo iniciar el pago. Inténtalo de nuevo.' });
    }
    return sendError(res, error);
  }
}
