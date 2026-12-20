import { useEffect } from 'react';
import Link from 'next/link';
import Stripe from 'stripe';
import confetti from 'canvas-confetti';
import { Button, Header, Icon, Segment } from 'semantic-ui-react';
import { requirePageAuth } from 'lib/auth';
import { getBook, recordPurchase } from 'lib/data';

export default function Success({ status, book }) {
  useEffect(() => {
    if (status === 'paid') confetti();
  }, [status]);

  if (status !== 'paid') {
    return (
      <Segment placeholder textAlign='center'>
        <Header icon>
          <Icon name={status === 'pending' ? 'hourglass half' : 'warning circle'} />
          {status === 'pending'
            ? 'Tu pago todavía se está procesando'
            : 'No pudimos confirmar este pago'}
        </Header>
        <p>Si se te cobró, el libro aparecerá en tu librería en unos minutos.</p>
        <Link href='/miLibreria'>
          <Button>Ir a mis libros</Button>
        </Link>
      </Segment>
    );
  }

  return (
    <Segment placeholder textAlign='center'>
      <Header icon>
        <Icon name='check circle' color='green' />
        ¡Gracias por tu compra!
        <Header.Subheader>{book.nombre} ya está en tu librería.</Header.Subheader>
      </Header>
      <Segment.Inline>
        <Link href={`/books/${book._id}`}>
          <Button color='orange'>Empezar a leer</Button>
        </Link>
        <Link href='/catalogo'>
          <Button basic>Seguir explorando</Button>
        </Link>
      </Segment.Inline>
    </Segment>
  );
}

// The purchase is recorded here, after Stripe confirms the payment, and only
// for the user who started the checkout.
export const getServerSideProps = async (ctx) => {
  const { session, redirect } = await requirePageAuth(ctx);
  if (redirect) return { redirect };

  const sessionId = ctx.query.session_id;
  if (typeof sessionId !== 'string' || !sessionId.startsWith('cs_')) {
    return { props: { status: 'invalid', book: null } };
  }

  let checkout;
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    checkout = await stripe.checkout.sessions.retrieve(sessionId);
  } catch (error) {
    return { props: { status: 'invalid', book: null } };
  }

  const { userId, bookId } = checkout.metadata || {};
  if (userId !== session.user.userId) {
    return { props: { status: 'invalid', book: null } };
  }
  if (checkout.payment_status !== 'paid') {
    return { props: { status: 'pending', book: null } };
  }

  const book = await getBook(bookId);
  if (!book) return { props: { status: 'invalid', book: null } };
  await recordPurchase(userId, bookId);

  return { props: { status: 'paid', book: { _id: book._id, nombre: book.nombre } } };
};
