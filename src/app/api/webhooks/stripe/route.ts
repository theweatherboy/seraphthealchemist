import { createClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import { handleLiveStripeWebhook } from '@/lib/stripe-live';
import type { Database } from '@/lib/supabase/database.types';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const signingSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const paymentLinkId = process.env.STRIPE_LIVE_PAYMENT_LINK_ID;
  const mode = process.env.STRIPE_LIVEMODE;
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!signingSecret || !paymentLinkId || !url || !key || !['true', 'false'].includes(mode ?? '')) {
    return Response.json({ error: 'Webhook configuration unavailable.' }, { status: 503 });
  }
  return handleLiveStripeWebhook(request, { signingSecret, paymentLinkId, livemode: mode === 'true' }, async payment => {
    const client = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await client.rpc('record_live_stripe_payment', payment);
    if (error) throw new Error('Payment recording failed');
    revalidatePath('/admin/live');
    revalidatePath('/admin');
    return data;
  });
}
