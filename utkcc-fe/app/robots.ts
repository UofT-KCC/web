import { MetadataRoute } from 'next';
import { METADATA_SAVES } from '@/lib/metadata';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/private/',
    },
    sitemap: new URL('/sitemap.xml', METADATA_SAVES.locationOrigin).toString(),
  };
}
