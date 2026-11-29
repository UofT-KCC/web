import Entry from './entry';
import AboutHomeIntro from '../(subpages)/about/aboutHomeIntro';
import ExecutivesHomeIntro from '../(subpages)/executives/executivesHomeIntro';
import SponsorsHomeIntro from '../(subpages)/sponsors/sponsorsHomeIntro';
import ResourcesHomeIntro from '../(subpages)/resources/resourcesHomeIntro';
import Newsletter from '../(subpages)/newsletter/page';
import EventsHomeIntro from '../(subpages)/events/eventsHomeIntro';

export default function Home() {
  return (
    <div className="flex flex-col">
      <Entry />
      {/* default: px-8 */}
      <div className="pl-safe-left pr-safe-right">
        <div className="px-4 lg:px-32 z-50 flex flex-col gap-y-[15vh] mb-[10vh]">
          {/* about intro */}
          <AboutHomeIntro />
          {/* events intro */}
          <EventsHomeIntro />
          {/* exec intro */}
          <ExecutivesHomeIntro />
          {/* sponsors intro */}
          <SponsorsHomeIntro />
          {/* resources intro */}
          <ResourcesHomeIntro />
          {/* newsletter intro */}
          <Newsletter />
        </div>
      </div>
    </div>
  );
}
