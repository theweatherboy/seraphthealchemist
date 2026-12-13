import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import ChakraAtmosphere from '@/components/chakras/ChakraAtmosphere';
import ChakraGlyph from '@/components/chakras/ChakraGlyph';
import { chakras, chakraContext, findChakra } from '@/data/chakras';
import styles from './chakra.module.css';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return chakras.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const chakra = findChakra((await params).slug);
  if (!chakra) notFound();
  return {
    title: `${chakra.name} Chakra | Seraph, The Alchemist`,
    description: `Explore the ${chakra.name} chakra through symbolic states, balancing practices, crystals, food options, and sound correspondences.`,
  };
}

export default async function ChakraPage({ params }: Props) {
  const chakra = findChakra((await params).slug);
  if (!chakra) notFound();
  const next = chakras[(chakras.indexOf(chakra) + 1) % chakras.length];
  const affirmations = ['I belong', 'I am', 'I feel', 'I do', 'I love', 'I speak', 'I see', 'I understand', 'I connect'];

  return (
    <article className={styles.page} style={{ '--chakra-color': chakra.color, '--chakra-art': `url('/images/chakras/${chakra.slug}-v2.webp')` } as CSSProperties}>
      <ChakraAtmosphere realmId={chakra.realmId} />
      <Link href="/chakras" className={styles.back}><ArrowLeft size={15} aria-hidden="true" /> All nine paths</Link>
      <header className={styles.header}>
        <div className={styles.chakraEmblem}><ChakraGlyph index={chakras.indexOf(chakra)} /></div>
        <p className="eyebrow">{String(chakra.number).padStart(2, '0')} / {chakra.realmName} realm</p>
        <h1>{chakra.name} <span>chakra</span></h1>
        <p className={styles.affirmation}>{affirmations[chakras.indexOf(chakra)]}</p>
      </header>
      <div className={styles.introduction}>
        <p className={styles.intro}>{chakra.overview ?? 'A spiritual and symbolic guide for reflection.'}</p>
        <a href="#important-context" className={styles.contextLink}>About these correspondences</a>
      </div>
      <nav id="chakra-paths" className={styles.chakraNav} aria-label="Explore the chakras">
        {chakras.map(item => <Link key={item.slug} href={`/chakras/${item.slug}`} aria-current={item.slug === chakra.slug ? 'page' : undefined} style={{ '--link-color': item.color } as CSSProperties}><span aria-hidden="true" />{item.name}</Link>)}
      </nav>

      <section className={styles.section} aria-labelledby="chakra-states">
        <div className={styles.sectionHeading}><p className="eyebrow">Notice the patterns</p><h2 id="chakra-states">Chakra states</h2></div>
        <div className={styles.states}>
          <div className={styles.card}><h3>Underactive</h3><p>{chakra.states.underactive}</p></div>
          <div className={`${styles.card} ${styles.balanced}`}><h3>Balanced</h3><p>{chakra.states.balanced}</p></div>
          <div className={styles.card}><h3>Overactive</h3><p>{chakra.states.overactive}</p></div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="balancing-correspondences">
        <div className={styles.sectionHeading}><p className="eyebrow">Bring intention to practice</p><h2 id="balancing-correspondences">Balancing correspondences</h2></div>
        <dl className={styles.correspondences}>
          <div className={styles.card}><dt>Crystals</dt><dd>{chakra.crystals}</dd></div>
          <div className={styles.card}><dt>Food options</dt><dd>{chakra.foods}</dd></div>
          <div className={styles.card}><dt>Frequency options</dt><dd><span className={styles.frequency}>{chakra.frequency} Hz <span aria-hidden="true">·</span> {chakra.note} note</span>{chakra.frequencyContext && <p>{chakra.frequencyContext}</p>}<a href="#important-context" className={styles.contextLink}>Symbolic sound associations</a></dd></div>
          <div className={styles.card}><dt>Balancing practices</dt><dd>{chakra.practices}</dd></div>
        </dl>
      </section>

      <section className={styles.section} aria-labelledby="balancing-states">
        <div className={styles.sectionHeading}><p className="eyebrow">Return to balance</p><h2 id="balancing-states">How to balance each state</h2></div>
        <div className={styles.practices}>
          <div className={styles.card}><h3>If underactive</h3><p>{chakra.underactivePractice}</p></div>
          <div className={styles.card}><h3>If overactive</h3><p>{chakra.overactivePractice}</p></div>
        </div>
      </section>

      <aside id="important-context" className={styles.context} aria-labelledby="context-title"><h2 id="context-title">Important context</h2><p>{chakraContext}</p>{chakra.editorialNote && <p>{chakra.editorialNote}</p>}</aside>
      {chakra.sources && <section className={styles.sources} aria-labelledby="sources-title">
        <h2 id="sources-title">Sources &amp; further reading</h2>
        <ul>{chakra.sources.map(source => <li key={source.href}><a href={source.href}>{source.label}</a><p>{source.description}</p></li>)}</ul>
      </section>}
      <footer className={styles.footer}>
        <Link href="#chakra-paths"><ArrowLeft size={15} aria-hidden="true" /> Return to the nine paths</Link>
        <Link href={`/chakras/${next.slug}`}>Explore {next.name} <ArrowRight size={15} aria-hidden="true" /></Link>
      </footer>
    </article>
  );
}
