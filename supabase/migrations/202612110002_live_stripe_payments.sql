begin;

-- Only the signed-webhook server may call the recording function. No public
-- table API access: the definer function owns both writes in one transaction.
create table public.live_stripe_payments (
  session_id text primary key,
  event_id text not null unique,
  request_id uuid not null,
  amount_cents bigint not null check (amount_cents between 1 and 9999999999),
  currency text not null check (currency = 'usd'),
  outcome text not null check (outcome in ('verified', 'manual_review')),
  recorded_at timestamptz not null default now()
);
alter table public.live_stripe_payments enable row level security;
revoke all on public.live_stripe_payments from public, anon, authenticated, service_role;
grant select on public.live_stripe_payments to authenticated, service_role;
create policy live_stripe_admin_read on public.live_stripe_payments for select to authenticated
  using (public.is_sanctuary_admin());
create policy live_stripe_service_read on public.live_stripe_payments for select to service_role using (true);

create function public.record_live_stripe_payment(
  stripe_event_id text, stripe_session_id text, live_request_id uuid,
  amount_cents bigint, payment_currency text
) returns text language plpgsql security definer set search_path = '' as $$
declare
  entry public.tiktok_live_queue%rowtype;
  result text := 'manual_review';
begin
  if stripe_event_id is null or stripe_event_id !~ '^evt_[a-zA-Z0-9_]+$'
    or stripe_session_id is null or stripe_session_id !~ '^cs_[a-zA-Z0-9_]+$'
    or live_request_id is null or amount_cents is null or amount_cents not between 1 and 9999999999
    or payment_currency is distinct from 'usd' then
    raise exception 'Invalid Stripe payment';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(stripe_session_id, 55));
  if exists(select 1 from public.live_stripe_payments p where p.session_id = stripe_session_id or p.event_id = stripe_event_id) then
    return 'duplicate';
  end if;
  select * into entry from public.tiktok_live_queue where id = live_request_id for update;
  if found and entry.payment_method = 'stripe' and entry.payment_status = 'unverified'
    and entry.status = 'waiting' and entry.payment_reference is null
    and ((entry.expected_amount is not null and amount_cents >= entry.expected_amount * 100)
      or (entry.expected_amount is null and amount_cents in (5500, 6600, 8800, 11100))) then
    update public.tiktok_live_queue set payment_status = 'verified',
      donated_amount = amount_cents / 100.0, payment_reference = stripe_session_id
      where id = live_request_id;
    result := 'verified';
  end if;
  insert into public.live_stripe_payments(session_id,event_id,request_id,amount_cents,currency,outcome)
    values(stripe_session_id,stripe_event_id,live_request_id,amount_cents,payment_currency,result);
  return result;
end;
$$;
revoke all on function public.record_live_stripe_payment(text,text,uuid,bigint,text) from public, anon, authenticated;
grant execute on function public.record_live_stripe_payment(text,text,uuid,bigint,text) to service_role;

commit;
