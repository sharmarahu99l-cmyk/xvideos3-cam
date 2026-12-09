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

export const FULL_DIRECTORY_CATEGORIES: string[] = [
  '1080p HD',
  '4K Porn',
  '60 FPS',
  'Amateur',
  'Anal',
  'Asian',
  'ASMR',
  'Babe',
  'BBW',
  'BDSM',
  'Big Ass',
  'Big Tits',
  'Bisexual',
  'Blonde',
  'Blowjob',
  'Bondage',
  'Brunette',
  'Bukkake',
  'College',
  'Compilation',
  'Cosplay',
  'Couple',
  'Creampie',
  'Cumshot',
  'Doctor',
  'Double Penetration',
  'Ebony',
  'Fetish',
  'Fisting',
  'Footjob',
  'For Women',
  'Gay',
  'Group Sex',
  'Handjob',
  'Hardcore',
  'HD Sex',
  'Hentai',
  'Homemade',
  'Hotel',
  'Housewives',
  'Interracial',
  'Japanese',
  'Latina',
  'Lesbian',
  'Lingerie',
  'Massage',
  'Masturbation',
  'Mature',
  'MILF',
  'Nurses',
  'Office',
  'Older Men',
  'Orgy',
  'Outdoor',
  'Petite',
  'Pornstar',
  'POV',
  'Public',
  'Redhead',
  'Shemale',
  'Sleep',
  'Small Tits',
  'Solo',
  'Squirt',
  'Striptease',
  'Students',
  'Swinger',
  'Teen 18+',
  'Threesome',
  'Toys',
  'Underwater',
  'Uniform',
  'Vintage',
  'VR Porn',
  'Webcam',
];

function normalizeCategoryQuery(name: string): string {
  const clean = name.trim();
  if (clean === '18+' || clean.toLowerCase() === 'indian teens') return 'indian teen';
  if (clean.toLowerCase() === 'desi ai') return 'indian model';
  return clean.replace(/\s*18\+/g, '').trim() || 'indian desi';
}

async function fetchSampleThumbs(query: string, perPage = 8): Promise<string[]> {
  try {
    const res = await fetch(
      `https://www.eporner.com/api/v2/video/search/?query=${encodeURIComponent(
        query
      )}&per_page=${perPage}&page=1&lq=1&thumbsize=big&order=most-popular&format=json`,
      {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(2600),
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

async function resolveCategoryList(
  names: string[],
  usedUrls: Set<string>,
  fallbackPool: string[]
): Promise<CatalogCategoryItem[]> {
  const items: CatalogCategoryItem[] = [];
  const batchSize = 15;

  for (let i = 0; i < names.length; i += batchSize) {
    const slice = names.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      slice.map((name) => fetchSampleThumbs(normalizeCategoryQuery(name), 4))
    );

    slice.forEach((name, idx) => {
      const slug = toCategorySlug(name);
      const query = normalizeCategoryQuery(name);
      const candidates = batchResults[idx] || [];

      let chosen = candidates.find((u) => !usedUrls.has(u)) || '';
      if (!chosen) {
        chosen =
          fallbackPool.find((u) => !usedUrls.has(u)) ||
          candidates[0] ||
          fallbackPool[0] ||
          '';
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

  return items;
}

export async function buildHomepageCatalog(): Promise<{
  preExisting: CatalogCategoryItem[];
  groupedSections: CatalogSection[];
}> {
  const usedUrls = new Set<string>();
  const [desiPool, globalPool] = await Promise.all([
    fetchSampleThumbs('indian desi', 60),
    fetchSampleThumbs('hd porn', 80),
  ]);
  const fallbackPool = [...desiPool, ...globalPool];

  const [preExisting, allDirectoryItems] = await Promise.all([
    resolveCategoryList(ALL_CATEGORIES, usedUrls, fallbackPool),
    resolveCategoryList(FULL_DIRECTORY_CATEGORIES, usedUrls, fallbackPool),
  ]);

  return {
    preExisting,
    groupedSections: [
      {
        title: 'All Categories (A–Z)',
        items: allDirectoryItems,
      },
    ],
  };
}
