import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { btree_gist } from '@electric-sql/pglite/contrib/btree_gist';

test('only admins edit LIVE prices; payments honor the menu captured at intake', async () => {
  const db = new PGlite({ extensions: { btree_gist } });
  const admin = '11111111-1111-4111-8111-111111111111';
  const oldRequest = '22222222-2222-4222-8222-222222222222';
  const newRequest = '33333333-3333-4333-8333-333333333333';
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role;
      create schema auth; create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb);
      create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
      grant usage on schema public, auth to anon, authenticated, service_role;`);
    const folder = new URL('../supabase/migrations/', import.meta.url);
    const files = (await readdir(folder)).filter(name => name.endsWith('.sql')).sort();
    for (const name of files.filter(name => !name.includes('editable_live_menu'))) await db.exec(await readFile(new URL(name, folder), 'utf8'));
    await db.query("select public.join_tiktok_live($1,'Existing','Guest','stripe',true,true)", [oldRequest]);
    await db.exec(await readFile(new URL('202612110003_editable_live_menu.sql', folder), 'utf8'));
    await db.query("insert into auth.users(id,email) values ($1,'admin@example.test')", [admin]);
    await db.query('insert into public.admin_memberships(user_id) values ($1)', [admin]);
    await db.exec('set role anon');
    assert.equal((await db.query('select * from public.live_menu')).rows.length, 5);
    await assert.rejects(db.query("update public.live_menu set price=1"), error => error.code === '42501');
    await db.exec('reset role; set role authenticated');
    assert.equal((await db.query("update public.live_menu set price=1 returning id")).rows.length, 0);
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [admin]);
    await db.query("update public.live_menu set title='Akashic insight',price=99.50,duration_minutes=15,note='A moment of clarity' where id='akashic'");
    const changed = (await db.query("select * from public.live_menu where id='akashic'")).rows[0];
    assert.equal(changed.price, '99.50');
    assert.equal(changed.duration_minutes, 15);
    assert.equal(changed.title, 'Akashic insight');
    for (const sql of ["price=0", "duration_minutes=0", "duration_minutes=481", "title=''"]) await assert.rejects(db.query(`update public.live_menu set ${sql} where id='general'`), error => error.code === '23514');
    await assert.rejects(db.query("delete from public.live_menu"), error => error.code === '42501');
    await assert.rejects(db.query("update public.live_menu set id='other'"), error => error.code === '42501');
    await db.exec('reset role; set role anon');
    assert.equal((await db.query("select title from public.live_menu where id='akashic'")).rows[0].title, 'Akashic insight');
    await db.query("select public.join_tiktok_live($1,'New','Guest','stripe',true,true)", [newRequest]);
    await db.exec('reset role; set role service_role');
    const pay = (event, session, id, amount) => db.query("select public.record_live_stripe_payment($1,$2,$3,$4,'usd') as result", [event, session, id, amount]);
    assert.equal((await pay('evt_old', 'cs_old', oldRequest, 8800)).rows[0].result, 'verified', 'earlier checkout still accepts the old price');
    assert.equal((await pay('evt_wrong', 'cs_wrong', newRequest, 8800)).rows[0].result, 'manual_review', 'new intake does not accept a retired price');
    assert.equal((await pay('evt_new', 'cs_new', newRequest, 9950)).rows[0].result, 'verified', 'new price works without a webhook code change');
    await db.exec('reset role; set role authenticated');
    await assert.rejects(db.query('update public.tiktok_live_queue set live_menu_amounts=array[1]::bigint[]'), error => error.code === '42501');
  } finally { await db.close(); }
});
