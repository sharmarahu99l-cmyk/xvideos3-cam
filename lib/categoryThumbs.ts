import { ALL_CATEGORIES, toCategorySlug } from '../app/lib/seoData';

export type CategoryEntry = CatalogCategoryItem;

export interface CatalogCategoryItem {
  name: string;
  slug: string;
  query: string;
  thumb: string;
  image: string;
}

export interface CatalogSection {
  title: string;
  items: CatalogCategoryItem[];
}

function normalizeCategoryQuery(name: string): string {
  const clean = name.trim();
  if (clean === '18+' || clean.toLowerCase() === 'indian teens') return 'indian teen';
  if (clean.toLowerCase() === 'desi ai') return 'indian model';
  return clean.replace(/\s*18\+/g, '').trim() || 'indian desi';
}

async function fetchSampleThumbs(query: string, perPage = 12): Promise<string[]> {
  try {
    const res = await fetch(
      `https://www.eporner.com/api/v2/video/search/?query=${encodeURIComponent(
        query
      )}&per_page=${perPage}&page=1&lq=1&thumbsize=big&order=most-popular&format=json`,
      {
        next: { revalidate: 1800 },
        signal: AbortSignal.timeout(3000),
      }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const videos = Array.isArray(data?.videos) ? data.videos : [];
    const urls: string[] = [];
    for (const v of videos) {
      const src = String(v?.default_thumb?.src || v?.thumbs?.[0]?.src || '').trim();
      if (src.startsWith('http') && !src.includes('no-thumb') && !src.includes('placeholder')) {
        urls.push(src);
      }
    }
    return urls;
  } catch {
    return [];
  }
}

export async function buildHomepageCatalog(): Promise<{
  preExisting: CatalogCategoryItem[];
  groupedSections: CatalogSection[];
}> {
  const usedUrls = new Set<string>();

  // Fetch category samples in controlled parallel batches + a rich fallback pool
  const fallbackPool = await fetchSampleThumbs('indian desi', 60);

  const items: CatalogCategoryItem[] = [];
  const batchSize = 8;

  for (let i = 0; i < ALL_CATEGORIES.length; i += batchSize) {
    const slice = ALL_CATEGORIES.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      slice.map((name) => fetchSampleThumbs(normalizeCategoryQuery(name), 6))
    );

    slice.forEach((name, idx) => {
      const slug = toCategorySlug(name);
      const query = normalizeCategoryQuery(name);
      const candidates = batchResults[idx] || [];

      let chosen = candidates.find((u) => !usedUrls.has(u)) || '';
      if (!chosen) {
        chosen = fallbackPool.find((u) => !usedUrls.has(u)) || candidates[0] || fallbackPool[0] || '';
      }
      if (chosen) usedUrls.add(chosen);

      items.push({
        name,
        slug,
        query,
        thumb: chosen,
        image: chosen,
      });
    });
  }

  return {
    preExisting: items,
    groupedSections: [],
  };
}
