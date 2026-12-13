# TikTok LIVE menu and Stripe payments

The LIVE page shows General Read ($55 / 5 minutes), Akashic Reading ($88 / 12 minutes), Mini Cleanse ($66), any two of those services ($111), and separate Healing ($55 / 5 minutes). Healing is excluded from the bundle. No cleanse duration has been assumed. Birth details remain optional and start collapsed; opening and closing the disclosure preserves entered values.

## Deployment and activation

Code is implemented locally. No production database migration, Stripe Dashboard change, real payment, or deployment has been performed.

1. Apply all three migrations in order to the intended Supabase environment: `202612110001_live_menu.sql`, `202612110002_live_stripe_payments.sql`, then `202612110003_editable_live_menu.sql`. The first adds General and Akashic choices while preserving historic selections. Deploy the application alongside these migrations.
2. Configure these **server-only** environment variables in the hosting environment:
   - `SUPABASE_SERVICE_ROLE_KEY`: privileged key for the same Supabase project used by the app. Never expose it in a browser or commit it.
   - `STRIPE_WEBHOOK_SECRET`: signing secret (`whsec_...`) for this particular destination.
   - `STRIPE_LIVE_PAYMENT_LINK_ID`: the Stripe `plink_...` ID of the LIVE payment link, not its public URL.
   - `STRIPE_LIVE_PAYMENT_LINK_URL`: public `https://buy.stripe.com/...` URL for that same link. If omitted, the existing production donation link is used. **Set a test link explicitly when testing.**
   - `STRIPE_LIVEMODE`: `false` for test/sandbox, `true` for production. Required explicitly.
3. In Stripe Workbench → Webhooks, create an event destination for **Your account**, with **Snapshot** payloads and these events: `checkout.session.completed` and `checkout.session.async_payment_succeeded`.
4. Use `https://www.seraphthealchemist.com/api/webhooks/stripe` for the production endpoint (or the actual deployed preview domain for testing). Copy its signing secret into the environment, then redeploy/restart.
5. Confirm the payment link allows the advertised USD amounts. This implementation does not change Stripe products, prices, discounts, or checkout settings. The menu is informational; it does not calculate a cart or prefill a charge.
6. In a separate test database and Stripe test mode, join the LIVE queue through the site, choose Stripe, and complete payment through the generated link. Confirm a successful delivery, verified payment, exact received amount, and Checkout Session reference in the admin LIVE queue. Resend the event and confirm it is counted once. Test a delayed payment if enabled.

For localhost, forward Stripe CLI events to `http://localhost:3010/api/webhooks/stripe` (adjust port), using the CLI listener's signing secret rather than the Dashboard secret. A generic `stripe trigger` event does not include the matching Payment Link and LIVE reference; use a real **test-mode** checkout from the site's queue confirmation for the end-to-end check.

## Behavior and boundaries

The server adds `client_reference_id=live_<request UUID>` to the donation link only after successful queue intake. The endpoint verifies Stripe's signature against the original raw body and requires a paid, one-time Checkout Session from the configured Payment Link and mode. Connected-account events and unrelated sessions are ignored. No API secret key is needed because this handler makes no Stripe API calls.

An atomic, service-role-only database function records a minimal payment audit and verifies the matching waiting Stripe entry. Both event and session IDs are unique. Retry deliveries, including a delayed success event for the same session, cannot double count. Database failures return HTTP 500 so Stripe can retry; missing configuration returns 503; invalid signatures return 400.

For current intake (no expected total), automatic verification requires one of the exact menu amounts captured when that visitor joined. The defaults are $55, $66, $88, and $111 USD; later admin edits apply to new entries, while existing entries retain their accepted amounts. Historic entries with an expected amount require at least that amount. Verification confirms receipt, not which services the customer is entitled to; Seraph still confirms the chosen services and healing/bundle eligibility. A second payment, mismatched method, removed/completed entry, already verified entry, unknown request, or unexpected amount is retained with `outcome = 'manual_review'` and does not overwrite queue data. No names, email addresses, birth details, or full Stripe payloads are copied into the audit table.

Admins can inspect `live_stripe_payments` through their authenticated database access; anonymous and non-admin users cannot read it. A Supabase SQL Editor check for exceptional payments:

```sql
select session_id, event_id, request_id, amount_cents, currency, recorded_at
from public.live_stripe_payments
where outcome = 'manual_review'
order by recorded_at desc;
```

Wrong-currency or malformed totals are logged by event/session ID for manual review, without a database write. Unmatched old links without a LIVE reference remain manual. Other payment providers, regular bookings, refunds, and disputes remain manual; those event types do not change the queue. The confirmation does not claim payment success just because checkout was opened.

## Validation

`node --test tests/stripe-live.test.mjs tests/tiktok-live.test.mjs` covers signatures, stale signatures, mode/link/reference checks, unpaid and delayed payments, database retries, duplicate events/sessions, fresh migrations, migration over an existing intake, new offering IDs, and anonymous/non-admin/admin/service-role permissions. No real payments are made by these tests. All eight test groups (Stripe/LIVE plus accounts, reviews, catalog, and booking regressions) passed. Targeted ESLint, TypeScript, and the production build passed. Browser checks passed at 1440, 768, 390, and 320 pixels: no horizontal overflow, birth fields optional and collapsed initially, values retained after toggling.

Official references: [Stripe webhook verification and delivery](https://docs.stripe.com/webhooks), [Payment Link client references](https://docs.stripe.com/payment-links/url-parameters).


## Editing the LIVE menu

Under **Admin → Services**, the **TikTok LIVE menu** editor sits directly beneath the permanent service editor and above scheduling. Each of the five offerings has editable name, USD price (including cents), optional duration in minutes, and optional note. Healing remains excluded from the bundle. Saves update the public card, request checkbox labels, and admin manual-entry labels. Permanent service pricing and scheduling are unchanged.

Apply `202612110003_editable_live_menu.sql` to enable this editor; until then it explicitly shows an unavailable message, and the public page retains the default menu. This migration has not been applied to the remote database. No production deployment has been made. Editing the website does not change fixed Stripe Payment Link prices; keep those settings aligned in Stripe. Queue payment verification uses a price snapshot taken at intake, so editing a price does not invalidate an already-open checkout.

`node --test tests/live-menu.test.mjs tests/stripe-live.test.mjs tests/tiktok-live.test.mjs` verifies public reads, anonymous/non-admin write denial, admin edits and validation, protected IDs and payment snapshots, fresh and existing-database migrations, and both old-price and new-price verification.
