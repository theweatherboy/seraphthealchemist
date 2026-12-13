import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin';
import Sidebar from '@/components/admin/Sidebar';
import './admin.css';
import './admin-sanctuary.css';

export const metadata: Metadata = { title: 'Administration | Seraph, The Alchemist', robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <div className="admin-shell admin-sanctuary"><Sidebar /><div className="admin-content"><div className="admin-moon" aria-hidden="true" />{children}</div></div>;
}
