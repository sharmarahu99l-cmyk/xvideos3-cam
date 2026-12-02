
function hasWidescreenThumb(v: any): boolean {
  const list = [
    ...(Array.isArray(v?.thumbs) ? v.thumbs : []),
    ...(v?.default_thumb ? [v.default_thumb] : []),
  ];
  return list.some(
    (t: any) =>
      typeof t?.width === 'number' &&
      typeof t?.height === 'number' &&
      t.height > 0 &&
      t.width >= 480 &&
      t.width / t.height >= 1.5
  );
}

import { searchUnifiedVideos } from './keywordFeed';
import { HOMEPAGE_CATEGORIES, NARROW_SEARCH_TERMS } from '../app/lib/seoData';

export interface FeedVideo {
  id: string;
  title: string;
  length_min?: string;
  views?: number;
  rate?: string;
  url?: string;
  embed?: string;
  default_thumb?: { src?: string };
  thumbs?: Array<{ src?: string }>;
  keywords?: string;
  [key: string]: unknown;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'into', 'video', 'videos', 'full',
  'hd', 'new', 'hot', 'free', 'watch', 'online', 'having', 'gets', 'get',
  'her', 'his', 'she', 'him', 'they', 'them', 'this', 'that', 'in', 'on',
  'at', 'to', 'of', 'a', 'an', 'is', 'are', 'by', 'part', 'clip', 'clips',
  '18+', '18',
]);

const INDIAN_FALLBACK_POOL: string[] = [
  ...HOMEPAGE_CATEGORIES.filter((c) => c !== '18+'),
  ...NARROW_SEARCH_TERMS,
];

function extractMeaningfulWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function buildSearchWaterfallQueries(rawQuery: string): string[] {
  const clean = rawQuery.trim().toLowerCase();
  const words = extractMeaningfulWords(clean);
  const queries: string[] = [];

  if (clean) queries.push(clean);

  // Adjacent 2-word pairs (e.g., "desi saree girl" -> "desi saree", "saree girl")
  for (let i = 0; i < words.length - 1; i++) {
    queries.push(`${words[i]} ${words[i + 1]}`);
  }

  // First + last word pair if 3+ words (e.g., "desi girl")
  if (words.length >= 3) {
    queries.push(`${words[0]} ${words[words.length - 1]}`);
  }

  // Individual meaningful words paired with "indian" if not already indian/desi
  for (const w of words) {
    if (w !== 'indian' && w !== 'desi') {
      queries.push(`indian ${w}`);
      queries.push(w);
    }
  }

  // Core Indian/Desi niche fallback pool
  for (const fallback of INDIAN_FALLBACK_POOL) {
    queries.push(fallback);
  }

  return Array.from(new Set(queries.map((q) => q.trim()).filter(Boolean)));
}

/**
 * Intelligent search:
 * 1. Pins exact query matches at Position #1+
 * 2. Expands into sub-keyword combinations (e.g., "desi saree", "desi girl")
 * 3. Fills remaining slots & deeper pages with Indian/Desi niche videos without duplicates
 */
export async function searchSmartIndianVideos(
  rawQuery: string,
  page: number = 1,
  perPage: number = 30,
  excludeId: string = ''
): Promise<FeedVideo[]> {
  const waterfall = buildSearchWaterfallQueries(rawQuery || 'indian desi');
  const seenIds = new Set<string>(excludeId ? [excludeId] : []);
  const collected: FeedVideo[] = [];

  // Calculate how many total unique items we need up through `page`
  const targetTotal = page * perPage;

  for (let idx = 0; idx < waterfall.length && collected.length < targetTotal; idx++) {
    const term = waterfall[idx];
    // For the primary query (idx === 0), respect requested page; for fallback tiers, pull from page 1..3
    const apiPage = idx === 0 ? 1 : Math.floor(idx / 6) + 1;
    const batch = (await searchUnifiedVideos(term, apiPage, perPage, '')) as FeedVideo[];

    for (const item of batch) {
      if (!item?.id || seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      collected.push(item);
      if (collected.length >= targetTotal) break;
    }
  }

  const start = (page - 1) * perPage;
  return collected.slice(start, start + perPage);
}

/**
 * 3-Tier Watch Page Similar Videos Waterfall:
 * Tier 1: Exact subject phrase from video title/tags (e.g., "indian aunty")
 * Tier 2: Sub-keyword expansion ("desi aunty", "aunty", secondary topic words)
 * Tier 3: Curated Indian/Desi niche pool so deeper pages never run dry
 */
export async function getSimilarIndianVideos(
  videoTitle: string,
  videoKeywords: string = '',
  excludeId: string = '',
  page: number = 1,
  perPage: number = 25
): Promise<FeedVideo[]> {
  const combinedText = `${videoTitle} ${videoKeywords}`;
  const words = extractMeaningfulWords(combinedText);

  const priorityQueries: string[] = [];

  // Detect primary Indian/Desi + subject pair (e.g., "indian aunty", "desi bhabhi", "telugu couple")
  const regionWord = words.find((w) =>
    ['indian', 'desi', 'telugu', 'tamil', 'bengali', 'mallu', 'punjabi', 'bollywood', 'hindi'].includes(w)
  ) || 'indian';

  const subjectWords = words.filter(
    (w) => !['indian', 'desi', 'sex', 'porn', 'xxx', 'mms'].includes(w)
  );

  if (subjectWords.length > 0) {
    priorityQueries.push(`${regionWord} ${subjectWords[0]}`);
    priorityQueries.push(`desi ${subjectWords[0]}`);
    priorityQueries.push(subjectWords[0]);
  }
  if (subjectWords.length > 1) {
    priorityQueries.push(`${regionWord} ${subjectWords[1]}`);
    priorityQueries.push(`${subjectWords[0]} ${subjectWords[1]}`);
  }

  const seedQuery = priorityQueries.length > 0 ? priorityQueries[0] : 'indian desi';
  const waterfall = Array.from(
    new Set([...priorityQueries, ...buildSearchWaterfallQueries(seedQuery)])
  );

  const seenIds = new Set<string>(excludeId ? [excludeId] : []);
  const collected: FeedVideo[] = [];
  const targetTotal = page * perPage;

  for (let idx = 0; idx < waterfall.length && collected.length < targetTotal; idx++) {
    const term = waterfall[idx];
    const apiPage = idx < 2 ? page : 1;
    const batch = (await searchUnifiedVideos(term, apiPage, perPage, '')) as FeedVideo[];

    for (const item of batch) {
      if (!item?.id || seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      collected.push(item);
      if (collected.length >= targetTotal) break;
    }
  }

  const start = (page - 1) * perPage;
  return collected.slice(start, start + perPage);
}
