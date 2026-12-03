import { Metadata } from 'next';
import localFont from 'next/font/local';
import Script from 'next/script';
import FooterContactInfo from '@/components/footerContactInfo';
import FooterVisibility from '@/components/footerVisibility';
import ChatWidget from '@/components/ChatWidget';
import NavigationProgress from '@/components/navigationProgress';
import { METADATA_SAVES } from '@/lib/metadata';
import './globals.css';

export const metadata: Metadata = {
  title: {
    template: `%s | ${METADATA_SAVES.siteName}`,
    default: `${METADATA_SAVES.siteName} - ${METADATA_SAVES.siteFullName}`,
  },
  description: METADATA_SAVES.siteDescription,
  authors: METADATA_SAVES.siteAuthors,
  keywords: ['UTKCC', 'University of Toronto', 'Uoft', 'Clubs'],
  referrer: 'origin-when-cross-origin',
  generator: 'Next.js',
  themeColor: '#FFF',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    minimumScale: 1,
    viewportFit: 'cover',
  },
  metadataBase: new URL(METADATA_SAVES.locationOrigin),
  // Each page sets its own canonical URL. One set here would be inherited by
  // every page and tell Google they're all copies of the homepage.
  colorScheme: 'only light',
  openGraph: {
    title: {
      template: `%s | ${METADATA_SAVES.siteName}`,
      default: METADATA_SAVES.siteName,
    },
    url: '/',
    siteName: METADATA_SAVES.siteName,
    description: METADATA_SAVES.siteDescription,
    type: 'website',
  },
  // Search engines may list every page and follow its links. (The beta site
  // stays out of search through the beta gate in middleware.ts.)
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  appleWebApp: {
    title: 'UTKCC',
    statusBarStyle: 'black-translucent',
    startupImage: [
      // 'public/assets/fonts/startup/apple-touch-startup-image-768x1004.png',
      // {
      //   url: 'public/assets/fonts/startup/apple-touch-startup-image-1536x2008.png',
      //   media: '(device-width: 768px) and (device-height: 1024px)',
      // },
    ],
    capable: true,
  },
  category: 'academic',
  verification: {
    google: '2sYmo44TnfFSo8jT2-TOaUR5fAd8p0TovKZ_H5vyNlI',
  },
};

const gMarket = localFont({
  src: [
    {
      path: './fonts/GmarketSansTTF/GmarketSansTTFMedium.ttf',
      weight: '500',
      style: 'normal',
    },
    {
      path: './fonts/GmarketSansTTF/GmarketSansTTFLight.ttf',
      weight: '300',
      style: 'normal',
    },
    {
      path: './fonts/GmarketSansTTF/GmarketSansTTFBold.ttf',
      weight: '700',
      style: 'normal',
    },
  ],
  display: 'swap',
  variable: '--font-main',
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={gMarket.className}>
      <body
        className="w-[100dvw] min-h-[100lvh]"
        // suppressHydrationWarning={true}
      >
        <Script
          type="module"
          src="https://unpkg.com/ionicons@7/dist/ionicons/ionicons.esm.js"
          strategy="afterInteractive"
        />
        <Script
          noModule
          src="https://unpkg.com/ionicons@7/dist/ionicons/ionicons.js"
          strategy="afterInteractive"
        />
        <NavigationProgress />
        {children}
        <FooterVisibility>
          <FooterContactInfo />
        </FooterVisibility>
        <ChatWidget />
      </body>
    </html>
  );
}
