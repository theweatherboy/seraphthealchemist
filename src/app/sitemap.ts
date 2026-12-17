import type { MetadataRoute } from 'next';
import fs from 'node:fs';
import path from 'node:path';
import { chakras } from '@/data/chakras';
import { getServices } from '@/lib/services';
import { SITE_URL } from '@/lib/seo';

// Read the live catalog so unpublished services do not remain in a cached sitemap.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['', '/about', '/services', '/tarot-readings', '/explore', '/grimoire', '/contact',
    '/birth-chart', '/chakras', '/reviews', '/support', '/tiktok-live', '/privacy-policy', '/terms-of-service'];
  const articles = fs.readdirSync(path.join(process.cwd(), 'content/grimoire'))
    .filter(file => file.endsWith('.mdx'))
    .map(file => `/grimoire/${encodeURIComponent(file.slice(0, -4))}`);
  const services = (await getServices()).map(service => `/services/${encodeURIComponent(service.slug)}`);
  return [...pages, ...articles, ...services, ...chakras.map(chakra => `/chakras/${chakra.slug}`)]
    .map(route => ({ url: `${SITE_URL}${route}` }));
}
