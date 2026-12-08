import {
  getHourlyKeywordFeed,
  searchUnifiedVideos,
  type UnifiedVideo,
} from './keywordFeed';

export const WEBSITE_TARGET_KEYWORDS: string[] = [
  'desi',
  'desi mms',
  'desi mms viral',
  'new desi mms',
  'desi mms free',
  'sex mms',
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

export async function getMainPageTargetFeed(
  page: number = 1,
  perPage: number = 30
): Promise<UnifiedVideo[]> {
  return getHourlyKeywordFeed('main', page, perPage, '');
}

export async function getIntelligentSearchResults(
  rawQuery: string,
  page: number = 1,
  perPage: number = 30
): Promise<UnifiedVideo[]> {
  const clean = rawQuery.trim();
  if (!clean) return getMainPageTargetFeed(page, perPage);
  return searchUnifiedVideos(clean, page, perPage, '');
}

const REGIONAL_MODIFIERS = [
  'desi', 'indian', 'hindi', 'telugu', 'tamil', 'bengali', 'mallu', 'punjabi', 'pakistani', 'bollywood',
];

const NICHE_TOPICS = [
  'anal', 'bhabhi', 'aunty', 'blowjob', 'homemade', 'mms', 'teen', 'milf', 'wife', 'girlfriend',
  'couple', 'village', 'maid', 'threesome', 'lesbian', 'boobs', 'big ass', 'hardcore', 'outdoor',
  'public', 'teacher', 'student', 'saree', 'hotel', 'car', 'webcam', 'solo', 'masturbation', 'virgins',
];

function cleanWatchTitleKey(title: string): string {
  return (title || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export async function getRelevantWatchVideos(
  clickedTitle: string,
  clickedKeywords: string = '',
  excludeId: string = '',
  page: number = 1,
  perPage: number = 25
): Promise<UnifiedVideo[]> {
  const safePage = Math.max(1, page);
  const safePerPage = Math.max(1, perPage);
  const combinedText = `${clickedTitle} ${clickedKeywords}`.toLowerCase();

  // 1. Detect exact regional modifier (e.g., "desi", "indian") and niche topic (e.g., "anal", "bhabhi")
  const matchedRegion = REGIONAL_MODIFIERS.find((r) => new RegExp(`\\b${r}\\b`, 'i').test(combinedText)) || '';
  const matchedTopics = NICHE_TOPICS.filter((t) => new RegExp(`\\b${t.replace(/\s+/g, '\\s+')}\\b`, 'i').test(combinedText));
  const fallbackKeywords = extractIntentKeywords(combinedText);

  const primaryTopic = matchedTopics[0] || fallbackKeywords[0] || 'desi mms';
  const secondaryTopic = matchedTopics[1] || fallbackKeywords[1] || '';

  // 2. Build ordered query ladder:
  //    - If clicked video is "Desi Anal" -> ["desi anal", "indian anal", "anal", ...]
  //    - If clicked video is "Anal" (no desi modifier) -> ["anal", "anal sex", "indian anal", ...]
  const queryLadder: string[] = [];
  if (matchedRegion && primaryTopic && !primaryTopic.includes(matchedRegion)) {
    queryLadder.push(`${matchedRegion} ${primaryTopic}`);
    if (matchedRegion === 'desi') queryLadder.push(`indian ${primaryTopic}`);
    if (matchedRegion === 'indian') queryLadder.push(`desi ${primaryTopic}`);
  }
  if (primaryTopic) queryLadder.push(primaryTopic);
  if (secondaryTopic) {
    if (matchedRegion && !secondaryTopic.includes(matchedRegion)) {
      queryLadder.push(`${matchedRegion} ${secondaryTopic}`);
    }
    queryLadder.push(secondaryTopic);
  }
  for (const kw of fallbackKeywords) {
    queryLadder.push(kw);
  }
  if (matchedRegion) {
    queryLadder.push(`${matchedRegion} mms`, matchedRegion);
  }
  queryLadder.push('desi mms', 'indian');

  const uniqueQueries = Array.from(new Set(queryLadder.map((q) => q.trim().toLowerCase()).filter(Boolean)));

  // 3. Accumulate strictly unique videos across pages 1..safePage so zero videos repeat when paginating
  const neededCount = safePage * safePerPage;
  const seenIds = new Set<string>(excludeId ? [excludeId] : []);
  const seenTitles = new Set<string>(clickedTitle ? [cleanWatchTitleKey(clickedTitle)] : []);
  const accumulated: UnifiedVideo[] = [];

  for (let qIdx = 0; qIdx < uniqueQueries.length && accumulated.length < neededCount; qIdx++) {
    const q = uniqueQueries[qIdx];
    // Pull up to 2 upstream pages per query tier before transitioning seamlessly to the next resembling query
    const maxUpstreamPages = qIdx === 0 ? Math.min(3, safePage + 1) : 2;
    for (let upPage = 1; upPage <= maxUpstreamPages && accumulated.length < neededCount; upPage++) {
      const batch = await searchUnifiedVideos(q, upPage, 40, '');
      if (!batch || batch.length === 0) break;

      // Prioritize items matching the primary topic/region on the first tier
      const sortedBatch =
        qIdx === 0
          ? [...batch].sort((a, b) => {
              const aHay = `${a.title} ${a.keywords || ''}`.toLowerCase();
              const bHay = `${b.title} ${b.keywords || ''}`.toLowerCase();
              const aScore =
                (primaryTopic && aHay.includes(primaryTopic) ? 10 : 0) +
                (matchedRegion && aHay.includes(matchedRegion) ? 6 : 0);
              const bScore =
                (primaryTopic && bHay.includes(primaryTopic) ? 10 : 0) +
                (matchedRegion && bHay.includes(matchedRegion) ? 6 : 0);
              return bScore - aScore;
            })
          : batch;

      let addedThisRound = 0;
      for (const item of sortedBatch) {
        if (!item?.id) continue;
        const tKey = cleanWatchTitleKey(item.title);
        if (seenIds.has(item.id) || (tKey && seenTitles.has(tKey))) continue;
        seenIds.add(item.id);
        if (tKey) seenTitles.add(tKey);
        accumulated.push(item);
        addedThisRound++;
        if (accumulated.length >= neededCount) break;
      }

      if (addedThisRound === 0) break;
    }
  }

  const startIdx = (safePage - 1) * safePerPage;
  return accumulated.slice(startIdx, startIdx + safePerPage);
}
