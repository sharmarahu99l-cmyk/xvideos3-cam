import type { MetadataRoute } from 'next';
import { getAllCatalogCategories } from '../lib/categoryThumbs';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://indiansexvideo.tv';
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'hourly', priority: 1.0 },
    { url: `${baseUrl}/categories`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/reels`, lastModified: now, changeFrequency: 'hourly', priority: 0.8 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = getAllCatalogCategories().map((cat) => ({
    url: `${baseUrl}/category/${cat.slug}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes];
}
