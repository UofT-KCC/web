import { Metadata } from 'next';
import ResourcesSection from './resourcesSection';
import { salesStatusText } from './salesStatus';

export const metadata: Metadata = {
  title: 'Resources',
  alternates: { canonical: '/resources' },
};

export const revalidate = 3600;

export default function Resources() {
  return <ResourcesSection salesStatusText={salesStatusText()} detailed />;
}
