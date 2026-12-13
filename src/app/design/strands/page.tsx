import type { Metadata } from 'next';
import StrandGallery from './StrandGallery';

export const metadata: Metadata = {
  title: 'Strand design studio | Seraph',
  robots: { index: false, follow: false },
};

export default function StrandDesignPage() {
  return <StrandGallery />;
}
