import {
  searchUnifiedVideos,
  getPinnedVideos,
  getHourlySeed,
  type UnifiedVideo,
} from './keywordFeed';

export const WEBSITE_TARGET_KEYWORDS: string[] = [
  'indian sex video',
  'desi mms',
  'indian bhabhi',
  'desi aunty',
  'hindi audio sex',
  'indian amateur',
  'desi viral mms',
  'indian homemade',
  'telugu sex',
  'bengali bhabhi',
  'indian couple',
  'desi girlfriend',
  'punjabi desi',
  'indian web series',
  'desi saree',
];

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'into', 'video', 'videos', 'full',
  'hd', '4k', '1080p', 'new', 'hot', 'free', 'watch', 'online', 'having',
  'gets', 'get', 'her', 'his', 'she', 'him', 'they', 'them', 'this', 'that',
  'in', 'on', 'at', 'to', 'of', 'a', 'an', 'is', 'are', 'by', 'part',
  'clip', 'clips', 'scene', 'scenes', 'episode', 'porn', 'sex', 'xxx',
  '18+', '18', 'tube', 'hub', 'com', 'www', 'http', 'https',
]);

export function extractIntentKeywords(text: string): string[] {
  if (!text) return [];
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  const phrases: string[] = [];
  for (let i = 0; i < cleaned.length - 1 && phrases.length < 3; i++) {
    phrases.push(`${cleaned[i]} ${cleaned[i + 1]}`);
  }

  return Array.from(new Set([...phrases, ...cleaned])).slice(0, 8);
}

export function parseIntentCookie(rawCookieValue?: string): string[] {
  if (!rawCookieValue) return [];
  try {
    return decodeURIComponent(rawCookieValue)
      .split('|')
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length >= 2)
      .slice(0, 6);
  } catch {
    return [];
  }
}

function scoreVideoRelevance(video: UnifiedVideo, intentTerms: string[]): number {
  const haystack = `${video.title || ''} ${video.keywords || ''}`.toLowerCase();
  let score = 0;
  for (let i = 0; i < intentTerms.length; i++) {
    const term = intentTerms[i].toLowerCase();
    if (!term) continue;
    const weight = Math.max(1, 8 - i);
    if (haystack.includes(term)) {
      score += term.includes(' ') ? weight * 3 : weight * 2;
    }
  }
  if (/\b(indian|desi|bhabhi|aunty|hindi|telugu|tamil|bengali|mallu|punjabi|bollywood)\b/i.test(haystack)) {
    score += 4;
  }
  return score;
}

export async function getMainPageTargetFeed(
  page: number = 1,
  perPage: number = 30
): Promise<UnifiedVideo[]> {
  const seed = getHourlySeed();
  const safePage = Math.max(1, page);

  const primaryTarget =
    WEBSITE_TARGET_KEYWORDS[(seed + safePage - 1) % WEBSITE_TARGET_KEYWORDS.length];
  const secondaryTarget =
    WEBSITE_TARGET_KEYWORDS[(seed + safePage + 4) % WEBSITE_TARGET_KEYWORDS.length];

  const [batch1, batch2] = await Promise.all([
    searchUnifiedVideos(primaryTarget, safePage, 20, ''),
    searchUnifiedVideos(secondaryTarget, Math.max(1, Math.ceil(safePage / 2)), 16, ''),
  ]);

  const seenIds = new Set<string>();
  const pool: UnifiedVideo[] = [];

  if (safePage === 1) {
    for (const p of getPinnedVideos()) {
      if (!seenIds.has(p.id)) {
        seenIds.add(p.id);
        pool.push(p);
      }
    }
  }

  const maxLen = Math.max(batch1.length, batch2.length);
  for (let i = 0; i < maxLen; i++) {
    for (const batch of [batch1, batch2]) {
      const item = batch[i];
      if (!item?.id || seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      pool.push(item);
    }
  }

  return pool.slice(0, perPage);
}

export async function getIntelligentSearchResults(
  rawQuery: string,
  page: number = 1,
  perPage: number = 30
): Promise<UnifiedVideo[]> {
  const clean = rawQuery.trim();
  if (!clean) return getMainPageTargetFeed(page, perPage);

  const safePage = Math.max(1, page);
  const hasDesiToken = /\b(indian|desi|hindi|telugu|tamil|bengali|mallu|punjabi|pakistani)\b/i.test(clean);
  const secondaryQuery = hasDesiToken ? clean.split(/\s+/)[0] || 'indian desi' : `indian ${clean}`;

  const [primaryBatch, secondaryBatch] = await Promise.all([
    searchUnifiedVideos(clean, safePage, 25, ''),
    secondaryQuery.toLowerCase() !== clean.toLowerCase()
      ? searchUnifiedVideos(secondaryQuery, 1, 15, '')
      : Promise.resolve([]),
  ]);

  const seenIds = new Set<string>();
  const combined: UnifiedVideo[] = [];
  for (const item of [...primaryBatch, ...secondaryBatch]) {
    if (!item?.id || seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    combined.push(item);
  }

  const rankTerms = [clean.toLowerCase(), ...extractIntentKeywords(clean)];
  combined.sort(
    (a, b) => scoreVideoRelevance(b, rankTerms) - scoreVideoRelevance(a, rankTerms)
  );

  return combined.slice(0, perPage);
}

export async function getRelevantWatchVideos(
  clickedTitle: string,
  clickedKeywords: string = '',
  excludeId: string = '',
  page: number = 1,
  perPage: number = 25
): Promise<UnifiedVideo[]> {
  const safePage = Math.max(1, page);
  const videoTerms = extractIntentKeywords(`${clickedTitle} ${clickedKeywords}`);

  const regionWord =
    videoTerms.find((w) =>
      ['indian', 'desi', 'telugu', 'tamil', 'bengali', 'mallu', 'punjabi', 'hindi', 'bollywood'].includes(w)
    ) || 'indian';

  const subjectTerms = videoTerms.filter((w) => !['indian', 'desi', 'hindi'].includes(w));
  const q1 = subjectTerms[0] ? `${regionWord} ${subjectTerms[0]}` : 'indian desi';
  const q2 = subjectTerms[1]
    ? `${regionWord} ${subjectTerms[1]}`
    : WEBSITE_TARGET_KEYWORDS[safePage % WEBSITE_TARGET_KEYWORDS.length];

  const [b1, b2] = await Promise.all([
    searchUnifiedVideos(q1, safePage, 18, ''),
    q2 !== q1 ? searchUnifiedVideos(q2, 1, 15, '') : Promise.resolve([]),
  ]);

  const seenIds = new Set<string>(excludeId ? [excludeId] : []);
  const results: UnifiedVideo[] = [];
  for (const item of [...b1, ...b2]) {
    if (!item?.id || seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    results.push(item);
  }

  results.sort(
    (a, b) => scoreVideoRelevance(b, videoTerms) - scoreVideoRelevance(a, videoTerms)
  );

  return results.slice(0, perPage);
}
