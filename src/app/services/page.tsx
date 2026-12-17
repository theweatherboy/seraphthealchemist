import { getServices } from '@/lib/services';
import SanctuaryServices from '@/components/services/SanctuaryServices';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/services', 'Compare Readings & Reiki Sessions', 'Browse intuitive readings, energy healing and guided journeys. Compare prices, see how long each session lasts and learn what to expect before booking.');

export default async function ServicesPage() {
  return <SanctuaryServices services={await getServices()} />;
}
