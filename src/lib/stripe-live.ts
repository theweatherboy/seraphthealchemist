import Stripe from 'stripe';

type Payment = { stripe_event_id: string; stripe_session_id: string; live_request_id: string; amount_cents: number; payment_currency: string };
type Config = { signingSecret: string; paymentLinkId: string; livemode: boolean };

// Kept independent of cookies and application authentication: Stripe authenticates
// the exact raw request body with its endpoint signing secret.
export async function handleLiveStripeWebhook(request: Request, config: Config, record: (payment: Payment) => Promise<string>) {
  const signature = request.headers.get('stripe-signature');
  if (!signature) return Response.json({ error: 'Missing signature.' }, { status: 400 });
  let event: Stripe.Event;
  try {
    event = Stripe.webhooks.constructEvent(await request.text(), signature, config.signingSecret);
  } catch {
    return Response.json({ error: 'Invalid signature.' }, { status: 400 });
  }
  if (event.livemode !== config.livemode || event.account) return Response.json({ received: true, ignored: true });
  if (event.type !== 'checkout.session.completed' && event.type !== 'checkout.session.async_payment_succeeded') return Response.json({ received: true, ignored: true });
  const session = event.data.object;
  const linkId = typeof session.payment_link === 'string' ? session.payment_link : session.payment_link?.id;
  if (session.mode !== 'payment' || session.payment_status !== 'paid' || linkId !== config.paymentLinkId) return Response.json({ received: true, ignored: true });
  const match = /^live_([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i.exec(session.client_reference_id ?? '');
  if (!match) return Response.json({ received: true, ignored: true });
  if (session.currency !== 'usd' || !Number.isSafeInteger(session.amount_total) || !session.amount_total || session.amount_total < 1 || session.amount_total > 9999999999) {
    console.warn('[stripe/live] Payment requires manual review:', event.id, session.id);
    return Response.json({ received: true, review: true });
  }
  try {
    const result = await record({ stripe_event_id: event.id, stripe_session_id: session.id, live_request_id: match[1], amount_cents: session.amount_total, payment_currency: session.currency });
    if (result === 'manual_review') console.warn('[stripe/live] Payment requires manual review:', event.id, session.id);
    return Response.json({ received: true });
  } catch {
    console.error('[stripe/live] Could not record payment:', event.id);
    return Response.json({ error: 'Payment recording unavailable. Retry delivery.' }, { status: 500 });
  }
}
