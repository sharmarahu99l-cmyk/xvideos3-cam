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

export const CATEGORY_DIRECTORY_SECTIONS: Array<{
  title: string;
  categories: string[];
}> = [
  {
    title: 'Popular & Trending',
    categories: [
      'Amateur', 'Homemade', 'Couple', 'POV', 'Hardcore', 'Compilation',
      'Solo', 'Public', 'Outdoor', 'Hotel', 'Housewives', 'Office',
    ],
  },
  {
    title: 'Ethnicity & Regional',
    categories: [
      'Asian', 'Japanese', 'Latina', 'Ebony', 'Interracial', 'Bisexual',
      'Gay', 'Lesbian', 'Shemale',
    ],
  },
  {
    title: 'Body Type & Age (18+)',
    categories: [
      'Babe', 'Teen 18+', 'MILF', 'Mature', 'Older Men', 'BBW',
      'Petite', 'Big Tits', 'Small Tits', 'Big Ass', 'Blonde', 'Brunette', 'Redhead',
    ],
  },
  {
    title: 'Acts & Oral',
    categories: [
      'Blowjob', 'Handjob', 'Footjob', 'Anal', 'Double Penetration', 'Fisting',
      'Creampie', 'Cumshot', 'Squirt', 'Bukkake', 'Masturbation', 'Toys',
    ],
  },
  {
    title: 'Group & Threesome',
    categories: [
      'Threesome', 'Group Sex', 'Orgy', 'Swinger',
    ],
  },
  {
    title: 'Roleplay, Fetish & Special Settings',
    categories: [
      'Underwater', 'Cosplay', 'Uniform', 'Nurses', 'Doctor', 'Students',
      'College', 'Massage', 'Lingerie', 'Striptease', 'BDSM', 'Bondage',
      'Fetish', 'Sleep', 'Webcam', 'ASMR', 'For Women', 'Pornstar', 'Vintage', 'Hentai',
    ],
  },
  {
    title: 'Video Quality & Formats',
    categories: [
      '4K Porn', '1080p HD', '60 FPS', 'HD Sex', 'VR Porn',
    ],
  },
];

function normalizeCategoryQuery(name: string): string {
  const clean = name.trim();
  if (clean === '18+' || clean.toLowerCase() === 'indian teens') return 'indian teen';
  if (clean.toLowerCase() === 'desi ai') return 'indian model';
  return clean.replace(/\s*18\+/g, '').trim() || 'indian desi';
}

async function fetchSampleThumbs(query: string, perPage = 6): Promise<string[]> {
  try {
    const res = await fetch(
      `https://www.eporner.com/api/v2/video/search/?query=${encodeURIComponent(
        query
      )}&per_page=${perPage}&page=1&lq=1&thumbsize=big&order=most-popular&format=json`,
      {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(2500),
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
  const batchSize = 18;

  for (let i = 0; i < names.length; i += batchSize) {
    const slice = names.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      slice.map((name) => fetchSampleThumbs(normalizeCategoryQuery(name), 3))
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
    fetchSampleThumbs('hd porn', 90),
  ]);
  const fallbackPool = [...desiPool, ...globalPool];

  const preExisting = await resolveCategoryList(ALL_CATEGORIES, usedUrls, fallbackPool);

  const groupedSections: CatalogSection[] = [];
  for (const section of CATEGORY_DIRECTORY_SECTIONS) {
    const sectionItems = await resolveCategoryList(section.categories, usedUrls, fallbackPool);
    groupedSections.push({
      title: section.title,
      items: sectionItems,
    });
  }

  return {
    preExisting,
    groupedSections,
  };
}
