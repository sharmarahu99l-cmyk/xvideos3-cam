import { ALL_CATEGORIES, HOMEPAGE_CATEGORIES, NARROW_SEARCH_TERMS } from '../app/lib/seoData';
import type { UnifiedVideo } from './keywordFeed';

export const WEBSITE_TAGS: string[] = Array.from(
  new Set([...HOMEPAGE_CATEGORIES, ...NARROW_SEARCH_TERMS, ...ALL_CATEGORIES])
).map((t) => t.toLowerCase().trim());

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  Accept: 'application/json, text/plain, */*',
};

function isValidThumb(src: string): boolean {
  const s = (src || '').toLowerCase().trim();
  return s.startsWith('http') && !s.includes('no-thumb') && !s.includes('placeholder') && !s.includes('blank.gif');
}

function assignWebsiteTags(title: string, rawTags: string, fallbackTag: string): string {
  const hay = `${title} ${rawTags}`.toLowerCase();
  const matched = WEBSITE_TAGS.filter((tag) => hay.includes(tag));
  const finalTags = Array.from(new Set([fallbackTag, ...matched, 'indian', 'desi'])).slice(0, 6);
  return finalTags.join(', ');
}

async function fetchRedTubeByWebsiteTag(tag: string, page: number, limit: number): Promise<UnifiedVideo[]> {
  const query = /\b(indian|desi|hindi|telugu|tamil|bengali|mallu|punjabi|bollywood)\b/i.test(tag)
    ? tag
    : `indian ${tag}`;
  const url = `https://api.redtube.com/?data=redtube.Videos.searchVideos&output=json&search=${encodeURIComponent(
    query
  )}&thumbsize=big&page=${Math.max(1, page)}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4500),
      headers: BROWSER_HEADERS,
    });
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data?.videos) ? data.videos : [];
    const out: UnifiedVideo[] = [];

    for (const entry of list) {
      const v = entry?.video || entry;
      const rawId = String(v?.video_id || v?.id || '').trim();
      const title = String(v?.title || '').trim();
      const thumb = String(v?.default_thumb || v?.thumb || '').trim();
      if (!rawId || !title || !isValidThumb(thumb)) continue;

      const id = rawId.startsWith('rt_') ? rawId : `rt_${rawId}`;
      const tagList = Array.isArray(v?.tags)
        ? v.tags.map((t: { tag_name?: string }) => t?.tag_name || '').join(', ')
        : '';

      out.push({
        id,
        title,
        default_thumb: { src: thumb },
        thumbs: Array.isArray(v?.thumbs)
          ? v.thumbs.map((t: { src?: string; width?: number; height?: number }) => ({
              src: t?.src,
              width: t?.width || 640,
              height: t?.height || 360,
            }))
          : [{ src: thumb, width: 640, height: 360 }],
        length_min: String(v?.duration || '06:00'),
        views: v?.views ?? 1200,
        keywords: assignWebsiteTags(title, tagList, tag),
        embed: `https://embed.redtube.com/?id=${rawId}&bgcolor=000000`,
        url: `/watch/${id}`,
        rate: String(v?.rating || '4.8'),
      });
      if (out.length >= limit) break;
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchPornhubByWebsiteTag(tag: string, page: number, limit: number): Promise<UnifiedVideo[]> {
  const query = /\b(indian|desi|hindi|telugu|tamil|bengali|mallu|punjabi|bollywood)\b/i.test(tag)
    ? tag
    : `indian ${tag}`;
  const url = `https://www.pornhub.com/webmasters/search?search=${encodeURIComponent(
    query
  )}&page=${Math.max(1, page)}&thumbsize=large`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4500),
      headers: BROWSER_HEADERS,
    });
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data?.videos) ? data.videos : [];
    const out: UnifiedVideo[] = [];

    for (const v of list) {
      const rawId = String(v?.video_id || '').trim();
      const title = String(v?.title || '').trim();
      const thumb = String(v?.default_thumb || v?.thumb || '').trim();
      if (!rawId || !title || !isValidThumb(thumb)) continue;

      const id = rawId.startsWith('ph_') ? rawId : `ph_${rawId}`;
      const tagList = Array.isArray(v?.tags)
        ? v.tags.map((t: { tag_name?: string }) => t?.tag_name || '').join(', ')
        : '';

      out.push({
        id,
        title,
        default_thumb: { src: thumb },
        thumbs: Array.isArray(v?.thumbs)
          ? v.thumbs.map((t: { src?: string; width?: number; height?: number }) => ({
              src: t?.src,
              width: t?.width || 640,
              height: t?.height || 360,
            }))
          : [{ src: thumb, width: 640, height: 360 }],
        length_min: String(v?.duration || '06:00'),
        views: v?.views ?? 1500,
        keywords: assignWebsiteTags(title, tagList, tag),
        embed: `https://www.pornhub.com/embed/${rawId}`,
        url: `/watch/${id}`,
        rate: String(v?.rating || '4.8'),
      });
      if (out.length >= limit) break;
    }
    return out;
  } catch {
    return [];
  }
}

async function queryWebsiteTagVideos(tag: string, page: number, limit: number): Promise<UnifiedVideo[]> {
  const [rt, ph] = await Promise.all([
    fetchRedTubeByWebsiteTag(tag, page, limit),
    fetchPornhubByWebsiteTag(tag, page, limit),
  ]);

  const seen = new Set<string>();
  const merged: UnifiedVideo[] = [];
  const maxLen = Math.max(rt.length, ph.length);

  for (let i = 0; i < maxLen; i++) {
    for (const batch of [rt, ph]) {
      const item = batch[i];
      if (!item?.id || seen.has(item.id)) continue;
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged.slice(0, limit);
}

/**
 * Fetches videos strictly mapped to your website's own tags (ALL_CATEGORIES) across Pages 1 to 10+.
 */
export async function fetchAllSixEpornerTags(
  page: number = 1,
  limit: number = 30,
  _order: string = 'latest'
): Promise<UnifiedVideo[]> {
  const safePage = Math.max(1, page);
  const safeLimit = Math.max(1, limit);

  // Rotate across your website's own tags per page so Pages 1..10+ always have fresh, distinct videos
  const primaryTags = [
    WEBSITE_TAGS[(safePage - 1) % WEBSITE_TAGS.length] || 'indian',
    WEBSITE_TAGS[(safePage + 2) % WEBSITE_TAGS.length] || 'desi mms',
    WEBSITE_TAGS[(safePage + 5) % WEBSITE_TAGS.length] || 'indian bhabhi',
  ];

  const apiPage = Math.max(1, Math.ceil(safePage / 3));
  const batches = await Promise.all(
    primaryTags.map((tag) => queryWebsiteTagVideos(tag, apiPage, 20))
  );

  const seen = new Set<string>();
  const interleaved: UnifiedVideo[] = [];
  const maxLen = Math.max(0, ...batches.map((b) => b.length));

  for (let i = 0; i < maxLen; i++) {
    for (const batch of batches) {
      const item = batch[i];
      if (!item?.id || seen.has(item.id)) continue;
      seen.add(item.id);
      interleaved.push(item);
    }
  }

  return interleaved.slice(0, safeLimit);
}

/**
 * Searches and filters videos strictly using your website's own tag taxonomy (ALL_CATEGORIES).
 */
export async function searchInsideSixEpornerTags(
  query: string,
  page: number = 1,
  limit: number = 30
): Promise<UnifiedVideo[]> {
  const clean = query.toLowerCase().trim();
  const safePage = Math.max(1, page);
  const safeLimit = Math.max(1, limit);

  if (!clean || clean === 'all') {
    return fetchAllSixEpornerTags(safePage, safeLimit, 'latest');
  }

  // Match against your website's own tag list first
  const matchedSiteTag =
    WEBSITE_TAGS.find((t) => t === clean) ||
    WEBSITE_TAGS.find((t) => clean.includes(t) || t.includes(clean)) ||
    clean;

  const results = await queryWebsiteTagVideos(matchedSiteTag, safePage, safeLimit);
  if (results.length >= safeLimit) {
    return results.slice(0, safeLimit);
  }

  const fallback = await fetchAllSixEpornerTags(safePage, safeLimit, 'latest');
  const seen = new Set(results.map((v) => v.id));
  for (const item of fallback) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      results.push(item);
    }
    if (results.length >= safeLimit) break;
  }

  return results.slice(0, safeLimit);
}
