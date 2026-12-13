export default function ChakraGlyph({ index = 0, className = '' }: { index?: number; className?: string }) {
  const petals = [8, 4, 6, 10, 12, 16, 2, 18, 12][index % 9];
  return <svg className={className} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth=".85" aria-hidden="true">
    {Array.from({ length: petals }, (_, i) => <ellipse key={i} cx="32" cy="23" rx="9" ry="18" transform={`rotate(${i * 360 / petals} 32 32)`} />)}
    <circle cx="32" cy="32" r="19" /><circle cx="32" cy="32" r="14" />
    <path d={index === 6 ? 'M14 32Q32 10 50 32Q32 54 14 32ZM32 25a7 7 0 1 0 0 14a7 7 0 1 0 0-14' : 'M32 17 45 40H19ZM32 47 19 24H45Z'} />
    <circle cx="32" cy="32" r="2" />
  </svg>;
}
