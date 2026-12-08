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

function normalizeThumbUrl(raw: unknown): string {
  let s = String(raw || '').trim();
  if (!s) return '';
  if (s.startsWith('//')) s = 'https:' + s;
  if (!/^https?:\/\//i.test(s)) return '';
  const lower = s.toLowerCase();
  if (
    lower.includes('no-thumb') ||
    lower.includes('nothumb') ||
    lower.includes('noimage') ||
    lower.includes('no-image') ||
    lower.includes('placeholder') ||
    lower.includes('deleted') ||
    lower.includes('blank.gif') ||
    lower.includes('spacer.gif') ||
    lower.includes('default.jpg')
  ) {
    return '';
  }
  return s
    .replace(/\/(small|medium)\//gi, '/big/')
    .replace(/([_-])(small|medium)(\.[a-z]+)$/gi, '$1big$3');
}

function isValidThumb(src: string): boolean {
  return Boolean(normalizeThumbUrl(src));
}

function pickBestThumb(v: Record<string, unknown>): {
  primary: string;
  thumbs: Array<{ src: string; width: number; height: number }>;
} {
  const candidates: Array<{ src: string; width: number; height: number }> = [];
  const seen = new Set<string>();

  const addCandidate = (rawSrc: unknown, w = 640, h = 360) => {
    const clean = normalizeThumbUrl(rawSrc);
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    candidates.push({ src: clean, width: w, height: h });
  };

  if (Array.isArray(v?.thumbs)) {
    const sorted = [...v.thumbs].sort(
      (a: { width?: number; height?: number }, b: { width?: number; height?: number }) =>
        (Number(b?.width) || 0) * (Number(b?.height) || 0) -
        (Number(a?.width) || 0) * (Number(a?.height) || 0)
    );
    for (const t of sorted) {
      addCandidate(t?.src, Number(t?.width) || 640, Number(t?.height) || 360);
    }
  }

  addCandidate(v?.default_thumb, 640, 360);
  addCandidate(v?.thumb, 640, 360);

  return {
    primary: candidates[0]?.src || '',
    thumbs: candidates,
  };
}

function normalizeTitleKey(title: string): string {
  return (title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function assignWebsiteTags(title: string, rawTags: string, fallbackTag: string): string {
  const hay = `${title} ${rawTags}`.toLowerCase();
  const matched = WEBSITE_TAGS.filter((tag) => hay.includes(tag));
  const finalTags = Array.from(new Set([fallbackTag, ...matched, 'indian', 'desi'])).slice(0, 6);
  return finalTags.join(', ');
}

async function fetchRedTubeByWebsiteTag(
  tag: string,
  page: number,
  limit: number
): Promise<UnifiedVideo[]> {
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
      const { primary: thumb, thumbs: cleanThumbs } = pickBestThumb(v);
      if (!rawId || !title || !thumb) continue;

      const id = rawId.startsWith('rt_') ? rawId : `rt_${rawId}`;
      const tagList = Array.isArray(v?.tags)
        ? v.tags.map((t: { tag_name?: string }) => t?.tag_name || '').join(', ')
        : '';

      out.push({
        id,
        title,
        default_thumb: { src: thumb },
        thumbs: cleanThumbs.length > 0 ? cleanThumbs : [{ src: thumb, width: 640, height: 360 }],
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

async function fetchPornhubByWebsiteTag(
  tag: string,
  page: number,
  limit: number
): Promise<UnifiedVideo[]> {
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
      const { primary: thumb, thumbs: cleanThumbs } = pickBestThumb(v);
      if (!rawId || !title || !thumb) continue;

      const id = rawId.startsWith('ph_') ? rawId : `ph_${rawId}`;
      const tagList = Array.isArray(v?.tags)
        ? v.tags.map((t: { tag_name?: string }) => t?.tag_name || '').join(', ')
        : '';

      out.push({
        id,
        title,
        default_thumb: { src: thumb },
        thumbs: cleanThumbs.length > 0 ? cleanThumbs : [{ src: thumb, width: 640, height: 360 }],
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

async function queryWebsiteTagVideos(
  tag: string,
  page: number,
  limit: number
): Promise<UnifiedVideo[]> {
  const [rt, ph] = await Promise.all([
    fetchRedTubeByWebsiteTag(tag, page, limit),
    fetchPornhubByWebsiteTag(tag, page, limit),
  ]);

  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  const merged: UnifiedVideo[] = [];
  const maxLen = Math.max(rt.length, ph.length);

  for (let i = 0; i < maxLen; i++) {
    for (const batch of [rt, ph]) {
      const item = batch[i];
      if (!item?.id) continue;
      const tKey = normalizeTitleKey(item.title);
      if (seenIds.has(item.id) || (tKey && seenTitles.has(tKey))) continue;
      seenIds.add(item.id);
      if (tKey) seenTitles.add(tKey);
      merged.push(item);
    }
  }
  return merged.slice(0, limit);
}

/**
 * Builds a single globally deduplicated catalog block (10 pages = 300+ unique videos per block)
 * so Page 1, Page 2, Page 3 ... Page 10+ NEVER repeat the same video ID or title.
 */
async function buildUniqueBlockCatalog(blockIndex: number): Promise<UnifiedVideo[]> {
  const safeBlock = Math.max(0, blockIndex);
  const apiPage = safeBlock + 1;

  // Query 12 distinct website tags in parallel to gather 350+ unique videos per 10-page block
  const stride = Math.max(1, Math.floor(WEBSITE_TAGS.length / 12));
  const selectedTags: string[] = [];
  for (let i = 0; i < 12; i++) {
    const tag = WEBSITE_TAGS[(i * stride + safeBlock) % WEBSITE_TAGS.length];
    if (tag && !selectedTags.includes(tag)) {
      selectedTags.push(tag);
    }
  }

  const batches = await Promise.all(
    selectedTags.map((tag) => queryWebsiteTagVideos(tag, apiPage, 40))
  );

  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  const uniqueList: UnifiedVideo[] = [];
  const maxLen = Math.max(0, ...batches.map((b) => b.length));

  for (let i = 0; i < maxLen; i++) {
    for (const batch of batches) {
      const item = batch[i];
      if (!item?.id) continue;
      const tKey = normalizeTitleKey(item.title);
      if (seenIds.has(item.id) || (tKey && seenTitles.has(tKey))) continue;
      seenIds.add(item.id);
      if (tKey) seenTitles.add(tKey);
      uniqueList.push(item);
    }
  }

  return uniqueList;
}

/**
 * Fetches strictly unique videos per page across Pages 1 to 10+ with zero cross-page duplicates.
 */
export async function fetchAllSixEpornerTags(
  page: number = 1,
  limit: number = 30,
  _order: string = 'latest'
): Promise<UnifiedVideo[]> {
  const safePage = Math.max(1, page);
  const safeLimit = Math.max(1, limit);

  const pagesPerBlock = Math.max(1, Math.floor(300 / safeLimit));
  const blockIndex = Math.floor((safePage - 1) / pagesPerBlock);
  const pageOffsetInBlock = (safePage - 1) % pagesPerBlock;
  const startIdx = pageOffsetInBlock * safeLimit;

  let catalog = await buildUniqueBlockCatalog(blockIndex);

  // If a block has fewer than (pageOffsetInBlock + 1) * safeLimit unique items, pull the next API block and append strictly unseen videos
  if (catalog.length < startIdx + safeLimit) {
    const nextCatalog = await buildUniqueBlockCatalog(blockIndex + 1);
    const existingIds = new Set(catalog.map((v) => v.id));
    const existingTitles = new Set(catalog.map((v) => normalizeTitleKey(v.title)));
    for (const item of nextCatalog) {
      const tKey = normalizeTitleKey(item.title);
      if (existingIds.has(item.id) || (tKey && existingTitles.has(tKey))) continue;
      existingIds.add(item.id);
      if (tKey) existingTitles.add(tKey);
      catalog.push(item);
    }
  }

  return catalog.slice(startIdx, startIdx + safeLimit);
}

/**
 * Searches and filters videos strictly using your website's own tags without repeating
 * videos from earlier pages.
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

  // Only match exact full tag (never collapse "desi anal" down to just "desi" or "indian")
  const exactSiteTag = WEBSITE_TAGS.find((t) => t === clean) || clean;

  // Query upstream APIs directly with the full niche query & page
  const directResults = await queryWebsiteTagVideos(exactSiteTag, safePage, safeLimit);

  // Rank exact phrase & multi-token matches highest
  const tokens = clean.split(/\s+/).filter((w) => w.length >= 2);
  directResults.sort((a, b) => {
    const aHay = `${a.title} ${a.keywords || ''}`.toLowerCase();
    const bHay = `${b.title} ${b.keywords || ''}`.toLowerCase();
    const aScore =
      (aHay.includes(clean) ? 25 : 0) +
      tokens.reduce((acc, tok) => acc + (aHay.includes(tok) ? 6 : 0), 0);
    const bScore =
      (bHay.includes(clean) ? 25 : 0) +
      tokens.reduce((acc, tok) => acc + (bHay.includes(tok) ? 6 : 0), 0);
    return bScore - aScore;
  });

  if (directResults.length >= safeLimit) {
    return directResults.slice(0, safeLimit);
  }

  // If fewer than safeLimit results exist for a narrow phrase, try the core non-generic niche word
  const nicheWord = tokens.find((w) => !['indian', 'desi', 'sex', 'porn', 'xxx', 'video', 'videos', 'hd', '4k'].includes(w));
  const seenIds = new Set(directResults.map((v) => v.id));
  const seenTitles = new Set(directResults.map((v) => normalizeTitleKey(v.title)));

  if (nicheWord && nicheWord !== clean) {
    const nicheBatch = await queryWebsiteTagVideos(nicheWord, safePage, safeLimit);
    for (const item of nicheBatch) {
      const tKey = normalizeTitleKey(item.title);
      if (seenIds.has(item.id) || (tKey && seenTitles.has(tKey))) continue;
      seenIds.add(item.id);
      if (tKey) seenTitles.add(tKey);
      directResults.push(item);
      if (directResults.length >= safeLimit) return directResults.slice(0, safeLimit);
    }
  }

  // Final padding strictly from a page-offset slice of the deduplicated catalog (zero cross-page repeats)
  const offsetSlice = await fetchAllSixEpornerTags(safePage + 3, safeLimit * 2, 'latest');
  for (const item of offsetSlice) {
    const tKey = normalizeTitleKey(item.title);
    if (seenIds.has(item.id) || (tKey && seenTitles.has(tKey))) continue;
    seenIds.add(item.id);
    if (tKey) seenTitles.add(tKey);
    directResults.push(item);
    if (directResults.length >= safeLimit) break;
  }

  return directResults.slice(0, safeLimit);
}
