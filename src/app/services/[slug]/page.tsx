import { getServices } from '@/lib/services';
import ServiceDetailContent from '@/components/services/ServiceDetailContent';
import { notFound } from 'next/navigation';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = (await getServices()).find(item => item.slug === slug);
  if (!service) notFound();
  return pageMetadata(`/services/${encodeURIComponent(slug)}`, service.title, service.description);
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const services = await getServices();
  const service = services.find((s) => s.slug === slug);

  if (!service) {
    notFound();
  }

  return <ServiceDetailContent service={service} />;
}
