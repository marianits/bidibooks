// Asks the server for a Stripe Checkout URL and sends the browser there.
// Throws an Error with a user-facing message if the session cannot be created.
export async function startCheckout(bookId) {
  const res = await fetch('/api/stripe/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookId }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) {
    throw new Error(data.error || 'No se pudo iniciar el pago.');
  }
  window.location.assign(data.url);
}
