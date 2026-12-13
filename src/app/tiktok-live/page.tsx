import { getLiveMenu } from '@/lib/live-menu-server';
import { liveMenuPrice } from '@/lib/live-menu';
import type { Metadata } from 'next';
import LiveAccess from './LiveAccess';
import { createClient } from '@/lib/supabase/server';
import styles from './tiktok-live.module.css';

const title = 'TikTok LIVE Offerings | Seraph, The Alchemist';
const description = 'Join the TikTok LIVE queue and donate through Cash App, PayPal, Venmo, or Stripe.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/tiktok-live' },
  openGraph: { title, description, url: '/tiktok-live' },
  twitter: { title, description },
};

export default async function TikTokLivePage() {
  const { items: menu } = await getLiveMenu();
  const client = await createClient();
  const user = client ? (await client.auth.getUser()).data.user : null;
  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <header className={styles.header}>
          <span className={styles.badge}><span aria-hidden="true" /> TikTok LIVE only</span>
          <h1>TikTok LIVE offerings</h1>
          <p className={styles.intro}>A little guidance. A moment of connection.</p>
          <p className={styles.notice}>Choose your moment of connection, then join the LIVE queue below.</p>
        </header>

        <section data-solar-card className={styles.priceMenu} aria-labelledby="live-menu-title">
          <div className={styles.menuHeading}><span aria-hidden="true">✧</span><div><p>EXCLUSIVELY ON TIKTOK LIVE</p><h2 id="live-menu-title">The LIVE menu</h2></div><span aria-hidden="true">✧</span></div>
          <dl className={styles.menuItems}>
            {menu.map(item => {
              const detail = [item.duration_minutes ? `${item.duration_minutes} mins` : '', item.note, item.id === 'bundle' ? 'Healing excluded' : item.id === 'healing' ? 'Booked separately' : ''].filter(Boolean).join(' · ');
              return <div key={item.id} className={item.id === 'bundle' ? styles.menuBundle : undefined}><dt>{item.title}{detail && <span>{detail}</span>}</dt><dd>{liveMenuPrice(item.price)}</dd></div>;
            })}
          </dl>
          <p className={styles.menuFootnote}>Prices in USD · For TikTok LIVE sessions only</p>
        </section>
        <LiveAccess signedIn={Boolean(user)} offerings={menu.filter(item => item.id !== 'bundle')} />
        <p className={styles.footer}>With gratitude, Seraph, The Alchemist</p>
      </div>
    </div>
  );
}
