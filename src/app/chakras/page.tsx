import Link from 'next/link';
import type { CSSProperties } from 'react';
import { ArrowRight } from 'lucide-react';
import { chakraNavigation } from '@/data/realms';
import ChakraGlyph from '@/components/chakras/ChakraGlyph';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/chakras', 'Explore the Nine Chakras', 'Explore nine symbolic energy centers, their correspondences, and practices for reflection and alignment.');
const themes = ['Belonging', 'Stability', 'Creation', 'Power', 'Connection', 'Expression', 'Insight', 'Awareness', 'Purpose'];

export default function ChakrasPage() {
  return <div className="chakra-overview">
    <header className="chakra-opening"><p className="eyebrow">The energetic architecture of your being</p><h1>Explore<br />the chakras</h1><p>A guided exploration of nine symbolic energy centers — to reflect, align, and reconnect with yourself.</p><a className="lavender-button" href="#nine-chakras">Explore the nine paths <ArrowRight size={18} /></a></header>
    <nav className="chakra-arches" id="nine-chakras" aria-label="Nine chakra paths">
      {chakraNavigation.map((chakra, index) => <Link href={`/chakras/${chakra.slug}`} key={chakra.slug} style={{ '--chakra-glow': chakra.color } as CSSProperties}><ChakraGlyph index={index} /><h2>{chakra.name}</h2><p>{themes[index]}</p><ArrowRight size={18} /></Link>)}
    </nav>
    <p className="chakra-overview-note">A spiritual and symbolic framework for personal reflection. Explore each path for practices, correspondences, and context.</p>
  </div>;
}
