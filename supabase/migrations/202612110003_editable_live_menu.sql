begin;

create table public.live_menu (
  id text primary key check (id in ('general','akashic','cleanse','bundle','healing')),
  title text not null check (char_length(btrim(title)) between 2 and 120),
  price numeric(8,2) not null check (price > 0 and price <= 999999),
  duration_minutes integer check (duration_minutes between 1 and 480),
  note text not null default '' check (char_length(note) <= 300),
  sort_order integer not null unique
);
insert into public.live_menu(id,title,price,duration_minutes,note,sort_order) values
  ('general','General read',55,5,'',1),
  ('akashic','Akashic reading',88,12,'',2),
  ('cleanse','Mini cleanse',66,null,'',3),
  ('bundle','Any 2 services',111,null,'Choose from the offerings above',4),
  ('healing','Healing',55,5,'',5);

alter table public.live_menu enable row level security;
revoke all on public.live_menu from public, anon, authenticated, service_role;
grant select on public.live_menu to anon, authenticated, service_role;
grant update(title,price,duration_minutes,note) on public.live_menu to authenticated;
create policy live_menu_public_read on public.live_menu for select to anon, authenticated, service_role using (true);
create policy live_menu_admin_update on public.live_menu for update to authenticated
  using (public.is_sanctuary_admin()) with check (public.is_sanctuary_admin());

-- Snapshot valid amounts when a visitor joins. Editing tomorrow's menu must
-- not invalidate a checkout already opened at today's prices.
create function public.current_live_menu_amounts() returns bigint[]
  language sql stable set search_path = '' as $$
  select array_agg((price * 100)::bigint order by sort_order) from public.live_menu;
$$;
revoke all on function public.current_live_menu_amounts() from public;
grant execute on function public.current_live_menu_amounts() to anon, authenticated, service_role;
alter table public.tiktok_live_queue add column live_menu_amounts bigint[] not null
  default public.current_live_menu_amounts();

create or replace function public.record_live_stripe_payment(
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
      or (entry.expected_amount is null and amount_cents = any(entry.live_menu_amounts))) then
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
