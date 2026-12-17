import { getServices } from '@/lib/services';
import SanctuaryServices from '@/components/services/SanctuaryServices';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/services', 'Psychic Readings, Mediumship & Energy Healing', 'Compare psychic readings, mediumship, Reiki and spiritual cord cutting services. Explore prices and learn how to prepare for an online session with Seraph.');

export default async function ServicesPage() {
  return <SanctuaryServices services={await getServices()} />;
}
