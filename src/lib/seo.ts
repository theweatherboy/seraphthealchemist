import type { Metadata } from 'next';

export const SITE_URL = 'https://www.seraphthealchemist.com';

export function pageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title: `${title} | Seraph the Alchemist`,
    description,
    alternates: { canonical: `${SITE_URL}${path}` },
    openGraph: {
      type: 'website', url: `${SITE_URL}${path}`, siteName: 'Seraph the Alchemist',
      title, description,
      images: [{ url: '/seraph-golden-share-v1.png', width: 1200, height: 1200, alt: 'Seraph the Alchemist' }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/seraph-golden-share-v1.png'] },
  };
}
