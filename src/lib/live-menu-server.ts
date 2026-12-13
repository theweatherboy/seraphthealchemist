import 'server-only';
import { createClient } from '@/lib/supabase/server';
import { defaultLiveMenu } from './live-menu';

export async function getLiveMenu() {
  const client = await createClient();
  if (!client) return { items: defaultLiveMenu, available: false };
  const { data, error } = await client.from('live_menu').select('*').order('sort_order');
  if (error || !data || data.length !== defaultLiveMenu.length) return { items: defaultLiveMenu, available: false };
  return { items: data, available: true };
}
