import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Moon, Sun, Compass, Triangle, Infinity as InfinityIcon, Sparkle } from 'lucide-react';
import SceneBackdrop from '@/components/visual/SceneBackdrop';
import PortalLink from '@/components/ui/PortalLink';
import styles from './earthly-home.module.css';
import portals from './offerings.module.css';
import { pageMetadata, SITE_URL } from '@/lib/seo';

export const metadata = pageMetadata('/', 'Spiritual Guidance, Tarot & Healing', 'Explore tarot, oracle, astrology, energy healing, and spiritual teachings with Seraph the Alchemist. Find a session or explore the Grimoire.');

const portalArtwork = ['divination', 'healing', 'journeys', 'teachings', 'loom'];
const offerings = [
  { name: 'Divination', copy: 'Clarity through tarot, oracle, and astrology.', href: '/services#seer', icon: Moon },
  { name: 'Healing', copy: 'Energetic clearing, Reiki, and quantum alignment.', href: '/services#healer', icon: Sun },
  { name: 'Journeys', copy: 'Guided experiences, deeper connection, and soul remembrance.', href: '/services#journey', icon: Compass },
  { name: 'Teachings', copy: 'Tools, practices, and wisdom for everyday alchemy.', href: '/grimoire', icon: Triangle },
  { name: 'The Alchemist’s Loom', copy: 'Custom experiences to weave it all together.', href: '/contact', icon: InfinityIcon },
];

export default function Home() {
  return <div className={styles.home}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: 'Seraph the Alchemist', publisher: { '@id': `${SITE_URL}/#person` } },
        { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: 'Seraph the Alchemist', url: `${SITE_URL}/about` },
      ],
    }).replace(/</g, '\\u003c') }} />
    <section className={styles.hero} aria-labelledby="sanctuary-title">
      <SceneBackdrop poster="/images/sanctuary-lavender-seraph-v1.webp" scene="sanctuary" className={styles.heroArt} label="sanctuary" priority speed={.23} controlClassName={styles.motionControl} />
      <div className={styles.heroShade} />
      <aside className={styles.marginNote} aria-hidden="true">Same<br />soul<br />more<br />magic<span>✦</span></aside>
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>A bridge between worlds</p>
        <h1 id="sanctuary-title">Sacred<br />knowledge</h1>
        <p className={styles.script}>for a More Aligned You</p>
        <p className={styles.description}>Ancient wisdom. Modern tools.<br />A sanctuary for multi-dimensional souls where the mystical meets the practical, and your soul’s wisdom finds a home in the here and now.</p>
        <Link className={styles.button} href="#offerings">Explore the offerings <ArrowRight size={19} strokeWidth={1} /></Link>
        <div className={styles.values}>
          <span><Moon strokeWidth={1} />Heal</span>
          <span><Sun strokeWidth={1} />Align</span>
          <span><Sparkle strokeWidth={1} />Evolve</span>
          <span><InfinityIcon strokeWidth={1} />Belong</span>
        </div>
        <div className={styles.moonOrnament} aria-hidden="true"><span />☽ ☽ ● ☾ ☾<span /></div>
      </div>
    </section>
    <section id="offerings" className={portals.section} aria-labelledby="offerings-title">
      <SceneBackdrop scene="offerings" className={portals.threads} label="portals" speed={.23} controlClassName={portals.motionControl} />
      <header className={portals.heading}>
        <p className={styles.eyebrow}>The offerings</p>
        <h2 id="offerings-title">One soul with infinite journeys.</h2>
        <div className={portals.ornament} aria-hidden="true"><span /><Sparkle size={16} strokeWidth={1} /><span /></div>
      </header>
      <div className={portals.grid}>
        {offerings.map(({ name, copy, href, icon: Icon }, index) => <PortalLink className={portals.card} href={href} key={name} aria-describedby={'portal-description-' + index}>
          <div className={portals.art} aria-hidden="true"><Image src={'/images/portal-' + portalArtwork[index] + '-v5.webp'} alt="" fill sizes="(max-width: 650px) 46vw, (max-width: 1000px) 30vw, 19vw" /></div>
          <div className={portals.caption}>
            <Icon className={portals.symbol} size={36} strokeWidth={1} aria-hidden="true" />
            <h3>{name}</h3><p className={portals.srOnly} id={'portal-description-' + index}>{copy}</p>
            <span className={portals.action} aria-hidden="true"><ArrowRight size={21} strokeWidth={1} /></span>
          </div>
        </PortalLink>)}
      </div>
      <div className={portals.furtherPaths}><Link href="/birth-chart">Your birth chart <Sun size={20} strokeWidth={1} /></Link><span aria-hidden="true">✦</span><Link href="/chakras/earth-star"><Sparkle size={20} strokeWidth={1} />Explore the nine chakras</Link></div>
    </section>
    <section className={styles.vision} aria-labelledby="vision-title">
      <div className={styles.visionArt} aria-hidden="true">
        <Image src="/images/sanctuary-lavender-seraph-v1.webp" alt="" fill sizes="100vw" />
      </div>
      <div className={styles.visionShade} />
      <div className={styles.visionCopy}>
        <p className={styles.eyebrow}>The vision</p>
        <h2 id="vision-title">A world in harmony</h2>
        <p className={styles.script}>Within and Without</p>
        <p className={styles.description}>I believe in a world where spiritual wisdom and everyday life exist in harmony — not as an escape, but as a return. And where your soul’s gifts are meant to be lived, not just explored.</p>
        <Link href="/about" className={styles.button}>Learn more <ArrowRight size={19} strokeWidth={1} /></Link>
      </div>
      <div className={styles.booking}>
        <p className={styles.eyebrow}>Book a reading</p>
        <h2>Begin your<br />next chapter</h2>
        <p className={styles.description}>Personalized readings, healing, and guidance to help you align, integrate, and move forward with clarity.</p>
        <Link href="/services" className={styles.button}>Book a reading <ArrowRight size={19} strokeWidth={1} /></Link>
      </div>
      <footer className={styles.footer}>
        <Link href="/" className={styles.wordmark}>Seraph<small>The Alchemist</small></Link>
        <p>Not to escape, but to be more present.</p>
        <nav aria-label="Footer"><Link href="/reviews">Testimonies</Link><Link href="/contact">Connect</Link><Link href="/account" prefetch={false}>Account</Link></nav>
        <div className={styles.legal}><span>© {new Date().getFullYear()} Seraph the Alchemist</span><Link href="/privacy-policy">Privacy</Link><Link href="/terms-of-service">Terms</Link></div>
      </footer>
    </section>
  </div>;
}
