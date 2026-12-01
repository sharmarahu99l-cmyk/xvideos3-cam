import type { MetadataRoute } from 'next';
import {
  HOMEPAGE_CATEGORIES,
  NARROW_SEARCH_TERMS,
  toCategorySlug,
} from './lib/seoData';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://indiansexvideo.tv';
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'hourly', priority: 1.0 },
    { url: `${base}/viral-desi-mms`, lastModified: now, changeFrequency: 'hourly', priority: 0.95 },
    { url: `${base}/categories`, lastModified: now, changeFrequency: 'daily', priority: 0.85 },
    { url: `${base}/reels`, lastModified: now, changeFrequency: 'hourly', priority: 0.8 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = [
    ...HOMEPAGE_CATEGORIES,
    ...NARROW_SEARCH_TERMS,
  ].map((label) => ({
    url: `${base}/category/${toCategorySlug(label)}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  return [...staticRoutes, ...categoryRoutes];
}
