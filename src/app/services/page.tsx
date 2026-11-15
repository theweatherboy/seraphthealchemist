import { getServices } from '@/lib/services';
import ServicesContent from '@/components/services/ServicesContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/services', 'Spiritual Services & Sessions', 'Explore tarot, oracle, astrology, energy healing, and guided spiritual journeys with Seraph the Alchemist.');

export default async function ServicesPage() {
  return <ServicesContent services={await getServices()} />;
}
