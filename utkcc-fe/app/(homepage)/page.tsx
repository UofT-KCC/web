import { Metadata } from 'next';
import Entry from './entry';
import { METADATA_SAVES } from '@/lib/metadata';
import AboutHomeIntro from '../(subpages)/about/aboutHomeIntro';
import ExecutivesHomeIntro from '../(subpages)/executives/executivesHomeIntro';
import SponsorsHomeIntro from '../(subpages)/sponsors/sponsorsHomeIntro';
import ResourcesHomeIntro from '../(subpages)/resources/resourcesHomeIntro';
import Newsletter from '../(subpages)/newsletter/page';
import EventsHomeIntro from '../(subpages)/events/eventsHomeIntro';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

// Tells search engines who the site belongs to, so a search for "UTKCC" can
// match the club's name, its full name and its Instagram to this site.
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${METADATA_SAVES.locationOrigin}#organization`,
      name: METADATA_SAVES.siteName,
      alternateName: [
        METADATA_SAVES.siteFullName,
        '토론토대학교 한인경영단체',
        'UofT Korean Commerce Community',
      ],
      url: METADATA_SAVES.locationOrigin,
      logo: new URL('/icon1.png', METADATA_SAVES.locationOrigin).toString(),
      description: METADATA_SAVES.siteDescription,
      parentOrganization: {
        '@type': 'CollegeOrUniversity',
        name: 'University of Toronto',
      },
      sameAs: ['https://www.instagram.com/utkcc_/', 'https://linktr.ee/utkcc'],
    },
    {
      '@type': 'WebSite',
      name: METADATA_SAVES.siteName,
      alternateName: METADATA_SAVES.siteFullName,
      url: METADATA_SAVES.locationOrigin,
      publisher: { '@id': `${METADATA_SAVES.locationOrigin}#organization` },
    },
  ],
};

export default function Home() {
  return (
    <div className="flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Entry />
      {/* default: px-8 */}
      <div className="pl-safe-left pr-safe-right">
        <div className="px-4 md:px-8 lg:px-14 xl:px-32 z-50 flex flex-col gap-y-[15vh] mb-[10vh]">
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
