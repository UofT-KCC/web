import ResourcesSection from './resourcesSection';
import { salesStatusText } from './salesStatus';

// The home page shows the Resources intro only; the deeper sections live on
// /resources.
export default function ResourcesHomeIntro() {
  return <ResourcesSection salesStatusText={salesStatusText()} />;
}
