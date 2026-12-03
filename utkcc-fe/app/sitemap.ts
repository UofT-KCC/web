import { MetadataRoute } from 'next';
import { METADATA_SAVES } from '@/lib/metadata';

// Every public page. locationOrigin already ends in "/", so paths are joined
// with new URL() rather than string concatenation (which gave "//about").
const pages = [
  '/',
  '/about',
  '/events',
  '/executives',
  '/sponsors',
  '/resources',
  '/newsletter',
  '/contact',
];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(path => ({
    url: new URL(path, METADATA_SAVES.locationOrigin).toString(),
    lastModified: new Date(),
  }));
}
