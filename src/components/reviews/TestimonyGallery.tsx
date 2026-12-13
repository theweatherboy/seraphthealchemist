'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { TestimonyGroup } from './TestimonyGroups';
import styles from './testimony-gallery.module.css';

export default function TestimonyGallery({ groups }: { groups: TestimonyGroup[] }) {
  const reviews = groups.flatMap(group => group.reviews.map(review => ({
    ...review, name: group.display_name, key: `${group.customer_id}-${review.id}`,
    body: review.review_revisions?.[0]?.body ?? '',
  }))).filter(review => review.body.trim());
  const [active, setActive] = useState(0);
  if (!reviews.length) return null;
  const current = active % reviews.length;
  const visible = reviews.length > 2
    ? [(current - 1 + reviews.length) % reviews.length, current, (current + 1) % reviews.length]
    : reviews.length === 2 ? [current, (current + 1) % reviews.length] : [current];
  const move = (direction: number) => setActive((current + direction + reviews.length) % reviews.length);

  return <section className={styles.gallery} aria-label="Client testimonies" aria-roledescription="carousel">
    <div className={styles.cards} data-count={visible.length}>
      {visible.map(index => {
        const review = reviews[index];
        const featured = index === current;
        const excerptLength = featured ? 330 : 190;
        const long = review.body.length > excerptLength;
        return <article data-solar-card className={`${styles.card} ${featured ? styles.featured : styles.side}`} key={review.key} aria-label={`Testimony ${index + 1} of ${reviews.length}`}>
          <span className={styles.quote} aria-hidden="true">“</span>
          <blockquote><p>{long ? `${review.body.slice(0, excerptLength).trimEnd()}…` : review.body}</p><footer>— {review.name}</footer></blockquote>
          {review.service_title && <p className={styles.service}>{review.service_title}</p>}
          <span className={styles.rating} role="img" aria-label={`${review.rating} out of 5 stars`}>{'✦'.repeat(Math.max(0, Math.min(5, review.rating)))}</span>
          {long && <details className={styles.full}><summary>Read full testimony</summary><p>{review.body}</p></details>}
        </article>;
      })}
    </div>
    {reviews.length > 1 && <div className={styles.controls}>
      <button type="button" onClick={() => move(-1)} aria-label="Previous testimony"><ArrowLeft size={18} /></button>
      <span className={styles.position} aria-live="polite" aria-atomic="true">{current + 1} <span>/ {reviews.length}</span></span>
      <button type="button" onClick={() => move(1)} aria-label="Next testimony"><ArrowRight size={18} /></button>
    </div>}
  </section>;
}
