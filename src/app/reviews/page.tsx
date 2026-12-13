import Link from 'next/link';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { type PublicReview, type TestimonyGroup } from '@/components/reviews/TestimonyGroups';
import TestimonyGallery from '@/components/reviews/TestimonyGallery';
import styles from './reviews.module.css';
import StarChoice from '@/components/reviews/StarChoice';
import SubmitButton from '@/components/auth/SubmitButton';
import { submitGuestReview } from './actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Testimonies | Seraph, The Alchemist',
  description: 'Reviews and service testimonies from the sanctuary.',
};

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<{ submitted?: string; error?: string }> }) {
  const params = await searchParams;
  const client = await createClient();
  let groups: TestimonyGroup[] = [];
  let unavailable = !client;
  if (client) {
    const { data, error } = await client.from('reviews')
      .select('id,customer_id,rating,review_revisions!review_revisions_review_id_fkey(body)')
      .eq('status', 'approved').order('updated_at', { ascending: false });
    unavailable = Boolean(error);
    if (error) console.warn('[reviews/public] Query failed:', error.code);
    const reviews = (data ?? []) as unknown as PublicReview[];
    const serviceNames = new Map<string, string>();
    if (reviews.length) {
      const { data: services, error: serviceError } = await client.from('public_review_services')
        .select('review_id,service_title').in('review_id', reviews.map(review => review.id));
      if (serviceError) console.warn('[reviews/services] Service titles unavailable:', serviceError.code);
      for (const service of services ?? []) serviceNames.set(service.review_id, service.service_title);
    }
    const byCustomer = new Map<string, TestimonyGroup>();
    for (const review of reviews) {
      if (!byCustomer.has(review.customer_id)) {
        const { data: profile } = await client.from('public_profile_names')
          .select('display_name').eq('id', review.customer_id).maybeSingle();
        byCustomer.set(review.customer_id, {
          customer_id: review.customer_id,
          display_name: profile?.display_name ?? 'Sanctuary member',
          reviews: [],
        });
      }
      byCustomer.get(review.customer_id)!.reviews.push({ ...review, service_title: serviceNames.get(review.id) });
    }
    groups = [...byCustomer.values()];
    const { data: guestReviews, error: guestError } = await client.from('guest_reviews')
      .select('id,first_name,last_name,service_title,rating,body,created_at')
      .eq('status', 'approved').order('created_at', { ascending: false });
    if (guestError) {
      console.warn('[reviews/guest-public] Query failed:', guestError.code);
      unavailable = true;
    }
    for (const review of guestReviews ?? []) {
      groups.push({
        customer_id: `guest-${review.id}`,
        display_name: `${review.first_name} ${review.last_name}`,
        reviews: [{ id: review.id, customer_id: `guest-${review.id}`, rating: review.rating,
          service_title: review.service_title ?? undefined, review_revisions: [{ body: review.body }], guest: true }],
      });
    }
  }
  return (
    <section className={styles.page}>
      <div className={styles.opening}>
        <p className="eyebrow">Words from the weave</p>
        <h1>Testimonies</h1>
        <p>Reflections from people who have walked a path with Seraph.</p>
      </div>
      {groups.length > 0 && <TestimonyGallery groups={groups} />}
      {unavailable && <div className={styles.empty} role="status">Some testimonies could not be loaded. Please try again shortly.</div>}
      {!unavailable && !groups.length && <div className={styles.empty}><p>Testimonies are being gathered.</p><Link href="/contact">Begin a session</Link></div>}
      <div className={styles.invitation}><span>Every path has a story.</span><a href="#share-your-experience">Share yours ↓</a></div>
      <details data-solar-card className={styles.submission} id="share-your-experience" open={Boolean(params.submitted || params.error)}>
        <summary><span>Share your experience</span><span>Leave a testimony +</span></summary>
      <section id="leave-a-review" className="guest-review-panel" aria-labelledby="leave-a-review-title">
        <p className="eyebrow">Share your experience</p><h2 id="leave-a-review-title">Leave a review</h2>
        <p>No account is needed. Your review appears here only after Seraph approves it.</p>
        {params.submitted && <p role="status" className="account-notice">Thank you. Your review is in the approval queue.</p>}
        {params.error && <p role="alert" className="account-notice">{params.error === 'unavailable' ? 'Reviews are unavailable right now. Please try again later.' : 'Check your name, rating, and review, then try again.'}</p>}
        <form action={submitGuestReview} className="account-form guest-review-form">
          <div className="guest-name-fields"><div><label htmlFor="guest-first-name">First name</label><input id="guest-first-name" name="first_name" autoComplete="given-name" maxLength={60} required /></div>
            <div><label htmlFor="guest-last-name">Last name</label><input id="guest-last-name" name="last_name" autoComplete="family-name" maxLength={60} required /></div></div>
          <label htmlFor="guest-service">Service received <span>(optional)</span></label><input id="guest-service" name="service_title" maxLength={120} placeholder="e.g. Tarot reading" />
          <StarChoice />
          <label htmlFor="guest-review">Your review</label><textarea id="guest-review" name="body" minLength={20} maxLength={1600} rows={5} required />
          <div className="guest-review-trap" aria-hidden="true"><label htmlFor="guest-website">Website</label><input id="guest-website" name="website" tabIndex={-1} autoComplete="off" /></div>
          <p className="account-fine-print">By submitting, you agree to the <Link href="/terms-of-service#testimonies">testimony terms</Link> and request publication of your name, rating, review, and optional service. See our <Link href="/privacy-policy#public-testimonies">Privacy Policy</Link>.</p>
          <SubmitButton pendingLabel="Submitting…">Submit for approval</SubmitButton>
        </form>
      </section>
      </details>
      <div className={styles.footer}>
        <Link href="/account">View your account</Link>
        <Link href="/">Return to the sanctuary</Link>
      </div>
    </section>
  );
}
