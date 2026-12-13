export type LiveMenuItem = { id: string; title: string; price: number; duration_minutes: number | null; note: string; sort_order: number };

export const defaultLiveMenu: LiveMenuItem[] = [
  { id: 'general', title: 'General read', price: 55, duration_minutes: 5, note: '', sort_order: 1 },
  { id: 'akashic', title: 'Akashic reading', price: 88, duration_minutes: 12, note: '', sort_order: 2 },
  { id: 'cleanse', title: 'Mini cleanse', price: 66, duration_minutes: null, note: '', sort_order: 3 },
  { id: 'bundle', title: 'Any 2 services', price: 111, duration_minutes: null, note: 'Choose from the offerings above', sort_order: 4 },
  { id: 'healing', title: 'Healing', price: 55, duration_minutes: 5, note: '', sort_order: 5 },
];

export const liveMenuPrice = (price: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(price) ? 0 : 2 }).format(price);
