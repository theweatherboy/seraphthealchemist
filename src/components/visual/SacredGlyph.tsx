type Glyph = 'moon' | 'lotus' | 'journey' | 'alchemy' | 'weave';

/** Decorative linework shared by the sanctuary's stone niches. */
export default function SacredGlyph({ kind, className }: { kind: Glyph; className?: string }) {
  return <svg className={className} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth=".8" aria-hidden="true">
    {kind === 'moon' && <><path d="M53 9a12 12 0 1 0 0 24 14 14 0 0 1 0-24Z" /><circle cx="50" cy="50" r="12" /><path d="M47 67a12 12 0 1 1 0 24 14 14 0 0 0 0-24Z" /></>}
    {kind === 'lotus' && <><path d="M50 82C24 57 38 31 50 13c12 18 26 44 0 69Z" /><path d="M50 82C19 77 16 48 19 31c22 6 37 25 31 51ZM50 82c31-5 34-34 31-51-22 6-37 25-31 51Z" /><path d="M50 82C23 91 10 73 5 55c23-2 38 9 45 27ZM50 82c27 9 40-9 45-27-23-2-38 9-45 27Z" /><path d="M12 86h76" /></>}
    {kind === 'journey' && <><path d="M50 4v92" opacity=".45" /><circle cx="50" cy="50" r="21" /><ellipse cx="50" cy="50" rx="34" ry="14" transform="rotate(-35 50 50)" /><path d="M53 8a10 10 0 1 0 0 20 12 12 0 0 1 0-20ZM47 72a10 10 0 1 1 0 20 12 12 0 0 0 0-20Z" /></>}
    {kind === 'alchemy' && <><path d="m50 7 42 76H8Z" /><circle cx="50" cy="57" r="25" /><path d="M50 7v84M16 68h68" opacity=".55" /><circle cx="50" cy="24" r="3" /></>}
    {kind === 'weave' && <><circle cx="50" cy="50" r="32" />{[0,60,120,180,240,300].map(angle => <circle key={angle} cx="50" cy="34" r="22" transform={`rotate(${angle} 50 50)`} />)}<path d="M50 4v92M4 50h92" opacity=".4" /></>}
  </svg>;
}
