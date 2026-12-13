import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import ts from 'typescript';
import Stripe from 'stripe';
import { PGlite } from '@electric-sql/pglite';
import { btree_gist } from '@electric-sql/pglite/contrib/btree_gist';

const source = await readFile(new URL('../src/lib/stripe-live.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022 } }).outputText;
const exports = {};
new Function('require', 'exports', compiled)(createRequire(import.meta.url), exports);
const { handleLiveStripeWebhook } = exports;
const id = '11111111-1111-4111-8111-111111111111';
const config = { signingSecret: 'whsec_local_test_only', paymentLinkId: 'plink_live_test', livemode: false };
const event = (changes = {}, sessionChanges = {}) => ({
  id: 'evt_test', type: 'checkout.session.completed', livemode: false, ...changes,
  data: { object: { id: 'cs_test_one', mode: 'payment', payment_status: 'paid', payment_link: config.paymentLinkId, client_reference_id: `live_${id}`, amount_total: 5500, currency: 'usd', ...sessionChanges } },
});
const request = (body, secret = config.signingSecret, timestamp) => {
  const payload = JSON.stringify(body);
  return new Request('https://example.test/api/webhooks/stripe', { method: 'POST', body: payload, headers: { 'stripe-signature': Stripe.webhooks.generateTestHeaderString({ payload, secret, timestamp }) } });
};

test('signed Stripe events verify only matching paid LIVE sessions and retry recording failures', async () => {
  const payments = [];
  const record = async payment => { payments.push(payment); return 'verified'; };
  assert.equal((await handleLiveStripeWebhook(request(event()), config, record)).status, 200);
  assert.equal(payments[0].live_request_id, id);
  assert.equal(payments[0].amount_cents, 5500);
  assert.equal((await handleLiveStripeWebhook(request(event(), 'wrong-secret'), config, record)).status, 400);
  assert.equal((await handleLiveStripeWebhook(request(event(), config.signingSecret, 1), config, record)).status, 400);
  assert.equal((await handleLiveStripeWebhook(new Request('https://example.test', { method: 'POST', body: '{}' }), config, record)).status, 400);
  for (const [changes, session] of [
    [{ livemode: true }, {}], [{ account: 'acct_other' }, {}], [{ type: 'charge.refunded' }, {}],
    [{}, { payment_status: 'unpaid' }], [{}, { mode: 'subscription' }], [{}, { payment_link: 'plink_other' }],
    [{}, { client_reference_id: null }], [{}, { client_reference_id: `booking_${id}` }],
    [{}, { currency: 'eur' }], [{}, { amount_total: 0 }], [{}, { amount_total: 55.5 }],
  ]) assert.equal((await handleLiveStripeWebhook(request(event(changes, session)), config, record)).status, 200);
  assert.equal(payments.length, 1, 'unpaid, unrelated, invalid, and wrong-mode events do not write');
  await handleLiveStripeWebhook(request(event({ type: 'checkout.session.async_payment_succeeded' })), config, record);
  assert.equal(payments.length, 2, 'delayed payments are recorded after settlement');
  assert.equal((await handleLiveStripeWebhook(request(event()), config, async () => { throw new Error('offline'); })).status, 500);
});

test('fresh and existing LIVE databases record payments atomically with restricted privileges', async () => {
  const db = new PGlite({ extensions: { btree_gist } });
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role;
      create schema auth; create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb);
      create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
      grant usage on schema public, auth to anon, authenticated, service_role;`);
    const folder = new URL('../supabase/migrations/', import.meta.url);
    const migrations = (await readdir(folder)).filter(name => name.endsWith('.sql')).sort();
    for (const name of migrations.filter(name => !name.startsWith('20261211'))) await db.exec(await readFile(new URL(name, folder), 'utf8'));
    await db.query("select public.join_tiktok_live($1,'Existing','Visitor','stripe',true,true)", [id]);
    for (const name of migrations.filter(name => name.startsWith('20261211'))) await db.exec(await readFile(new URL(name, folder), 'utf8'));
    const pay = (eventId = 'evt_one', session = 'cs_one', requestId = id, amount = 5500) => db.query("select public.record_live_stripe_payment($1,$2,$3,$4,'usd') as result", [eventId, session, requestId, amount]);
    await db.exec('set role anon');
    await assert.rejects(pay(), error => error.code === '42501');
    await assert.rejects(db.query('select * from public.live_stripe_payments'), error => error.code === '42501');
    const newId = '22222222-2222-4222-8222-222222222222';
    await db.query("select public.join_tiktok_live_offerings($1,'New','Visitor','stripe',true,true,array['general','akashic'])", [newId]);
    await db.exec('reset role; set role authenticated');
    await assert.rejects(pay(), error => error.code === '42501');
    assert.equal((await db.query('select * from public.live_stripe_payments')).rows.length, 0);
    await db.exec('reset role; set role service_role');
    assert.equal((await pay()).rows[0].result, 'verified');
    assert.equal((await pay()).rows[0].result, 'duplicate');
    assert.equal((await pay('evt_async')).rows[0].result, 'duplicate');
    assert.equal((await pay('evt_second', 'cs_second')).rows[0].result, 'manual_review');
    assert.equal((await pay('evt_small', 'cs_small', newId, 100)).rows[0].result, 'manual_review');
    assert.equal((await pay('evt_new', 'cs_new', newId, 11100)).rows[0].result, 'verified');
    await assert.rejects(db.query("update public.live_stripe_payments set outcome='verified'"), error => error.code === '42501');
    await db.exec('reset role');
    const row = (await db.query('select * from public.tiktok_live_queue where id=$1', [id])).rows[0];
    assert.equal(row.payment_status, 'verified');
    assert.equal(row.donated_amount, '55.00');
    assert.equal(row.payment_reference, 'cs_one');
    assert.equal(row.status, 'waiting', 'payment does not complete the reading');
    const admin = '33333333-3333-4333-8333-333333333333';
    await db.query("insert into auth.users(id,email) values ($1,'admin@example.test')", [admin]);
    await db.query('insert into public.admin_memberships(user_id) values ($1)', [admin]);
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [admin]);
    await db.exec('set role authenticated');
    assert.equal((await db.query('select * from public.live_stripe_payments')).rows.length, 4);
    await assert.rejects(pay(), error => error.code === '42501');
  } finally { await db.close(); }
});
