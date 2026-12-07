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
  for (let i = 0; i < cleaned.length - 1 && phrases.length < 4; i++) {
    phrases.push(`${cleaned[i]} ${cleaned[i + 1]}`);
  }

  return Array.from(new Set([...phrases, ...cleaned])).slice(0, 10);
}

export function parseIntentCookie(rawCookieValue?: string): string[] {
  if (!rawCookieValue) return [];
  try {
    const decoded = decodeURIComponent(rawCookieValue);
    return decoded
      .split('|')
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length >= 2)
      .slice(0, 8);
  } catch {
    return [];
  }
}

function scoreVideoRelevance(
  video: UnifiedVideo,
  intentTerms: string[]
): number {
  const haystack = `${video.title || ''} ${video.keywords || ''}`.toLowerCase();
  let score = 0;

  for (let i = 0; i < intentTerms.length; i++) {
    const term = intentTerms[i].toLowerCase();
    if (!term) continue;
    const weight = Math.max(1, 10 - i);
    if (haystack.includes(term)) {
      score += term.includes(' ') ? weight * 3 : weight * 2;
    }
  }

  // Boost core Indian/Desi niche alignment
  if (/\b(indian|desi|bhabhi|aunty|hindi|telugu|tamil|bengali|mallu|punjabi|bollywood)\b/i.test(haystack)) {
    score += 4;
  }

  return score;
}

/**
 * Main Page Feed Algorithm:
 * Loads videos driven by the website's core target keywords, and if the user
 * has clicked or searched videos, blends and re-ranks relevant videos at the top.
 */
export async function getMainPageTargetFeed(
  page: number = 1,
  perPage: number = 30,
  userIntentKeywords: string[] = []
): Promise<UnifiedVideo[]> {
  const seed = getHourlySeed();
  const safePage = Math.max(1, page);

  // Pick 3 rotating target keywords for this hour + page so main pages always stay fresh and relevant
  const primaryTarget =
    WEBSITE_TARGET_KEYWORDS[(seed + safePage - 1) % WEBSITE_TARGET_KEYWORDS.length];
  const secondaryTarget =
    WEBSITE_TARGET_KEYWORDS[(seed + safePage + 3) % WEBSITE_TARGET_KEYWORDS.length];
  const tertiaryTarget =
    WEBSITE_TARGET_KEYWORDS[(seed + safePage + 7) % WEBSITE_TARGET_KEYWORDS.length];

  const intentQueries = userIntentKeywords
    .slice(0, 2)
    .map((kw) =>
      /\b(indian|desi|hindi|telugu|tamil|bengali|mallu|punjabi)\b/i.test(kw)
        ? kw
        : `indian ${kw}`
    );

  const queriesToRun = Array.from(
    new Set([...intentQueries, primaryTarget, secondaryTarget, tertiaryTarget])
  ).slice(0, 4);

  const batches = await Promise.all(
    queriesToRun.map((q, idx) =>
      searchUnifiedVideos(q, idx === 0 ? safePage : Math.max(1, Math.ceil(safePage / 2)), 16, '')
    )
  );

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

  const maxLen = batches.reduce((m, b) => Math.max(m, b.length), 0);
  for (let i = 0; i < maxLen; i++) {
    for (const batch of batches) {
      const item = batch[i];
      if (!item?.id || seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      pool.push(item);
    }
  }

  // If user has clicked or searched keywords, rank matching videos higher while preserving variety
  if (userIntentKeywords.length > 0) {
    const pinnedCount = safePage === 1 ? getPinnedVideos().length : 0;
    const pinnedSlice = pool.slice(0, pinnedCount);
    const rest = pool.slice(pinnedCount);
    rest.sort(
      (a, b) =>
        scoreVideoRelevance(b, userIntentKeywords) -
        scoreVideoRelevance(a, userIntentKeywords)
    );
    return [...pinnedSlice, ...rest].slice(0, perPage);
  }

  return pool.slice(0, perPage);
}

/**
 * Intelligent Search Feed Algorithm:
 * Detects exact query + sub-phrases + Indian/Desi intent expansion so search results
 * never return empty or irrelevant videos.
 */
export async function getIntelligentSearchResults(
  rawQuery: string,
  page: number = 1,
  perPage: number = 30
): Promise<UnifiedVideo[]> {
  const clean = rawQuery.trim();
  if (!clean) return getMainPageTargetFeed(page, perPage, []);

  const safePage = Math.max(1, page);
  const terms = extractIntentKeywords(clean);
  const queries: string[] = [clean];

  if (!/\b(indian|desi|hindi|telugu|tamil|bengali|mallu|punjabi|pakistani)\b/i.test(clean)) {
    queries.push(`indian ${clean}`);
    queries.push(`desi ${clean}`);
  }

  for (const t of terms.slice(0, 3)) {
    if (t !== clean.toLowerCase()) queries.push(t);
  }

  const uniqueQueries = Array.from(new Set(queries)).slice(0, 4);
  const batches = await Promise.all(
    uniqueQueries.map((q, idx) =>
      searchUnifiedVideos(q, idx === 0 ? safePage : 1, 20, '')
    )
  );

  const seenIds = new Set<string>();
  const combined: UnifiedVideo[] = [];

  for (const batch of batches) {
    for (const item of batch) {
      if (!item?.id || seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      combined.push(item);
    }
  }

  const rankTerms = [clean.toLowerCase(), ...terms];
  combined.sort(
    (a, b) => scoreVideoRelevance(b, rankTerms) - scoreVideoRelevance(a, rankTerms)
  );

  return combined.slice(0, perPage);
}

/**
 * Watch Page Click-Relevance Algorithm:
 * Detects the exact subject & keywords of the video the user just clicked,
 * blends with their recent click/search history, and returns tightly relevant videos.
 */
export async function getRelevantWatchVideos(
  clickedTitle: string,
  clickedKeywords: string = '',
  excludeId: string = '',
  page: number = 1,
  perPage: number = 25,
  userIntentKeywords: string[] = []
): Promise<UnifiedVideo[]> {
  const safePage = Math.max(1, page);
  const videoTerms = extractIntentKeywords(`${clickedTitle} ${clickedKeywords}`);

  const regionWord =
    videoTerms.find((w) =>
      ['indian', 'desi', 'telugu', 'tamil', 'bengali', 'mallu', 'punjabi', 'hindi', 'bollywood'].includes(w)
    ) || 'indian';

  const subjectTerms = videoTerms.filter(
    (w) => !['indian', 'desi', 'hindi'].includes(w)
  );

  const queryCandidates: string[] = [];
  if (subjectTerms[0]) {
    queryCandidates.push(`${regionWord} ${subjectTerms[0]}`);
    queryCandidates.push(subjectTerms[0]);
  }
  if (subjectTerms[1]) {
    queryCandidates.push(`${regionWord} ${subjectTerms[1]}`);
  }
  if (userIntentKeywords[0]) {
    queryCandidates.push(userIntentKeywords[0]);
  }
  queryCandidates.push(WEBSITE_TARGET_KEYWORDS[safePage % WEBSITE_TARGET_KEYWORDS.length]);

  const uniqueQueries = Array.from(new Set(queryCandidates)).slice(0, 4);
  const batches = await Promise.all(
    uniqueQueries.map((q, idx) =>
      searchUnifiedVideos(q, idx < 2 ? safePage : 1, 18, '')
    )
  );

  const seenIds = new Set<string>(excludeId ? [excludeId] : []);
  const results: UnifiedVideo[] = [];

  for (const batch of batches) {
    for (const item of batch) {
      if (!item?.id || seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      results.push(item);
    }
  }

  const allRankTerms = [...videoTerms, ...userIntentKeywords];
  results.sort(
    (a, b) => scoreVideoRelevance(b, allRankTerms) - scoreVideoRelevance(a, allRankTerms)
  );

  return results.slice(0, perPage);
}
