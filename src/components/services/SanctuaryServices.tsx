import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Service } from '@/data/services';
import ServiceCard from './ServiceCard';
import ChakraPaths from '@/components/chakras/ChakraPaths';
import SacredGlyph from '@/components/visual/SacredGlyph';
import styles from './sanctuary-services.module.css';

const categories = [
  { id: 'seer', name: 'The Seer', copy: 'Divination & insight', glyph: 'moon', action: 'Explore readings' },
  { id: 'healer', name: 'The Healer', copy: 'Energy & restoration', glyph: 'lotus', action: 'Explore healings' },
  { id: 'alchemist', name: 'The Alchemist', copy: 'Transformation & integration', glyph: 'alchemy', action: 'Explore paths' },
  { id: 'oracle', name: 'The Oracle', copy: 'Spiritual guidance & divination', glyph: 'moon', action: 'Explore guidance' },
  { id: 'journey', name: 'The Journey', copy: 'Deeper connection & remembrance', glyph: 'journey', action: 'Explore journeys' },
] as const;

export default function SanctuaryServices({ services }: { services: Service[] }) {
  const available = categories.filter(category => services.some(service => service.category === category.id));
  const featured = services.find(service => /goddess/i.test(service.title)) ?? services.find(service => service.category === 'journey');
  return <div className={styles.page}>
    <header className={styles.opening}>
      <p className="eyebrow">The offerings</p><h1>Services</h1>
      <p className={styles.subtitle}>Readings · Healings · Journeys</p>
      <p>Preparing for your first session? Explore <Link className="underline" href="/grimoire/questions-to-ask-tarot">questions to ask in a tarot reading</Link> or learn <Link className="underline" href="/grimoire/first-energy-healing-session">what to expect from energy healing</Link>.</p>
    </header>
    <div className={styles.content}>
      <ChakraPaths />
      <nav className={styles.paths} aria-label="Featured service categories">
        {available.filter(category => ['seer', 'healer', 'alchemist'].includes(category.id)).map(({ id, name, copy, glyph, action }, index) => <Link href={`#${id}`} key={id} data-solar-card className={styles.path}>
          <div className={styles.niche} data-niche={index} aria-hidden="true" />
          <div className={styles.pathCopy}><h2>{name}</h2><p>{copy}</p><SacredGlyph kind={glyph} className={styles.glyph} />
            <ul>{services.filter(service => service.category === id).slice(0, 4).map(service => <li key={service.slug}>{service.title}</li>)}</ul>
            <span className={styles.pathAction}>{action}<ArrowRight size={16} /></span>
          </div>
        </Link>)}
      </nav>
      <aside data-solar-card className={styles.banner}><div><p className="eyebrow">{featured ? 'Featured journey' : 'Your next chapter'}</p><h2>{featured?.title ?? 'A path that is yours'}</h2><p>{featured?.subtitle ?? 'Get in touch to find the right place to begin.'}</p></div><Link className={styles.pathAction} href={featured ? `/services/${featured.slug}` : '/contact'}>Begin the journey <ArrowRight size={18} /></Link></aside>
      <nav className={styles.categories} aria-label="All service categories">{available.map(category => <a href={`#${category.id}`} key={category.id}>{category.name}</a>)}</nav>
      {available.map(({ id, name, copy }) => <section className="service-category" id={id} key={id}>
        <header><p className="eyebrow">{copy}</p><h2>{name}</h2></header>
        <div className="service-catalog">{services.filter(service => service.category === id).map(service => <ServiceCard service={service} key={service.slug} />)}</div>
      </section>)}
    </div>
  </div>;
}
