'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { defaultLiveMenu } from '@/lib/live-menu';

export async function saveLiveMenuItem(form: FormData) {
  const { client } = await requireAdmin();
  const id = String(form.get('id') ?? '');
  const title = String(form.get('title') ?? '').trim();
  const note = String(form.get('note') ?? '').trim();
  const priceText = String(form.get('price') ?? '').trim();
  const price = Number(priceText);
  const durationText = String(form.get('duration_minutes') ?? '').trim();
  const duration = durationText === '' ? null : Number(durationText);
  if (!defaultLiveMenu.some(item => item.id === id) || title.length < 2 || title.length > 120 || note.length > 300
    || !/^\d+(\.\d{1,2})?$/.test(priceText) || price <= 0 || price > 999999
    || (duration !== null && (!Number.isInteger(duration) || duration < 1 || duration > 480))) redirect('/admin/services?error=live-menu#live-menu');
  const { data, error } = await client.from('live_menu').update({ title, price, duration_minutes: duration, note }).eq('id', id).select('id').maybeSingle();
  if (error || !data) redirect('/admin/services?error=live-menu#live-menu');
  revalidatePath('/tiktok-live');
  revalidatePath('/admin/services');
  revalidatePath('/admin/live');
  redirect('/admin/services?saved=live-menu#live-menu');
}
