import SubmitButton from '@/components/auth/SubmitButton';
import { saveLiveMenuItem } from '@/app/admin/live-menu-actions';
import { getLiveMenu } from '@/lib/live-menu-server';
import { liveMenuPrice } from '@/lib/live-menu';

export default async function LiveMenuEditor() {
  const { items, available } = await getLiveMenu();
  return <section className="account-next" id="live-menu">
    <h2>TikTok LIVE menu</h2>
    <p className="account-fine-print">Edit the offerings shown on the LIVE page. These are separate from permanent services and appointment scheduling. Healing stays outside the two-service bundle.</p>
    <p className="account-fine-print">Changes update the website and payment verification for new queue entries. If your Stripe Payment Link uses fixed prices, update those in Stripe too.</p>
    {!available ? <p role="alert">LIVE menu editing is unavailable until the latest LIVE menu migration is applied.</p> : items.map(item => <details className="review-entry" key={item.id}>
      <summary><strong>{item.title}</strong> · {liveMenuPrice(item.price)}{item.duration_minutes ? ` · ${item.duration_minutes} mins` : ''}</summary>
      <form action={saveLiveMenuItem} className="account-form">
        <input type="hidden" name="id" value={item.id} />
        <label htmlFor={`live-title-${item.id}`}>Name</label><input id={`live-title-${item.id}`} name="title" defaultValue={item.title} minLength={2} maxLength={120} required />
        <label htmlFor={`live-price-${item.id}`}>Price (USD)</label><input id={`live-price-${item.id}`} name="price" type="number" min="0.01" max="999999" step="0.01" defaultValue={item.price} required />
        <label htmlFor={`live-duration-${item.id}`}>Duration in minutes (optional)</label><input id={`live-duration-${item.id}`} name="duration_minutes" type="number" min="1" max="480" step="1" defaultValue={item.duration_minutes ?? ''} />
        <label htmlFor={`live-note-${item.id}`}>Menu note (optional)</label><textarea id={`live-note-${item.id}`} name="note" maxLength={300} defaultValue={item.note} />
        {item.id === 'bundle' && <p className="account-fine-print">“Healing excluded” is always displayed with this offer.</p>}
        <SubmitButton pendingLabel="Saving…">Save LIVE offering</SubmitButton>
      </form>
    </details>)}
  </section>;
}
