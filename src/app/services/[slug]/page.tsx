import { getServices } from '@/lib/services';
import ServiceDetailContent from '@/components/services/ServiceDetailContent';
import { notFound } from 'next/navigation';
import { pageMetadata, SITE_URL } from '@/lib/seo';
import { cache } from 'react';
import { serviceTopic } from './topics';

const getService = cache(async (slug: string) => {
  const service = (await getServices()).find(item => item.slug === slug);
  if (!service) notFound();
  return service;
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await getService(slug);
  const topic = serviceTopic(service);
  return pageMetadata(`/services/${encodeURIComponent(slug)}`, topic?.title ?? service.title, topic?.description ?? service.description);
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await getService(slug);
  const url = `${SITE_URL}/services/${encodeURIComponent(slug)}`;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service', url, name: service.title, description: service.description,
        provider: { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: 'Seraph the Alchemist' },
        offers: { '@type': 'Offer', url, price: service.price, priceCurrency: 'USD' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Services', item: `${SITE_URL}/services` },
          { '@type': 'ListItem', position: 2, name: service.title, item: url },
        ],
      },
    ],
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
    <ServiceDetailContent service={service} topic={serviceTopic(service)} />
  </>;
}
