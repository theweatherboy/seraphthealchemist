import type { Metadata } from 'next';
import BirthChartExperience from './BirthChartExperience';

export const metadata: Metadata = {
  title: 'Birth Chart & Personal Outlook | Seraph, The Alchemist',
  description: 'Explore your natal placements, month-by-month planetary shifts, and an optional numerology life-purpose reading.',
  alternates: { canonical: 'https://www.seraphthealchemist.com/birth-chart' },
};

export default function BirthChartPage() {
  return <BirthChartExperience />;
}
