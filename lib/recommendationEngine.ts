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

export async function getRelevantWatchVideos(
  clickedTitle: string,
  clickedKeywords: string = '',
  excludeId: string = '',
  page: number = 1,
  perPage: number = 25
): Promise<UnifiedVideo[]> {
  const terms = extractIntentKeywords(`${clickedTitle} ${clickedKeywords}`);
  const query = terms[0] || 'desi mms';
  const batch = await searchUnifiedVideos(query, page, perPage + 5, '');
  return batch.filter((v) => v.id !== excludeId).slice(0, perPage);
}
