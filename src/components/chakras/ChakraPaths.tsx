import Link from 'next/link';
import type { CSSProperties } from 'react';
import { chakraNavigation } from '@/data/realms';
import ChakraGlyph from './ChakraGlyph';

export default function ChakraPaths() {
  return <nav className="chakra-paths" aria-label="Explore all nine chakras">
    <Link className="chakra-paths-title" href="/chakras">Explore<br />the chakras</Link>
    <div>{chakraNavigation.map((chakra, index) => <Link href={`/chakras/${chakra.slug}`} key={chakra.slug} style={{ '--chakra-glow': chakra.color } as CSSProperties}>
      <ChakraGlyph index={index} /><span>{chakra.name}</span>
    </Link>)}</div>
  </nav>;
}
