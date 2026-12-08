import type { UnifiedVideo } from './keywordFeed';

export const ALLOWED_EPORNER_TAGS = [
  { slug: 'desi', query: 'desi', url: 'https://www.eporner.com/tag/desi/' },
  { slug: 'desi-mms-wwShyL1h', query: 'desi mms', url: 'https://www.eporner.com/tag/desi-mms-wwShyL1h/' },
  { slug: 'desi-mms-viral', query: 'desi mms viral', url: 'https://www.eporner.com/tag/desi-mms-viral/' },
  { slug: 'new-desi-mms', query: 'new desi mms', url: 'https://www.eporner.com/tag/new-desi-mms/' },
  { slug: 'desi-mms-free', query: 'desi mms free', url: 'https://www.eporner.com/tag/desi-mms-free/' },
  { slug: 'sex-mms', query: 'sex mms', url: 'https://www.eporner.com/tag/sex-mms/' },
] as const;

const SORT_ROTATION = ['latest', 'most-popular', 'top-weekly', 'top-monthly', 'top-rated'] as const;

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  Accept: 'application/json, text/plain, */*',
  'Accept-Language': 'en-US,en;q=0.9',
};

function isValidThumbUrl(src: string): boolean {
  const lower = (src || '').toLowerCase().trim();
  if (!lower.startsWith('http')) return false;
  if (
    lower.includes('no-thumb') ||
    lower.includes('placeholder') ||
    lower.includes('deleted') ||
    lower.includes('blank.gif')
  ) {
    return false;
  }
  return true;
}

function normalizeApiVideos(list: unknown[], tagLabel: string): UnifiedVideo[] {
  if (!Array.isArray(list)) return [];
  const out: UnifiedVideo[] = [];
  for (const raw of list) {
    const v = raw as Record<string, unknown>;
    const id = String(v?.id || '').trim();
    const title = String(v?.title || '').trim();
    const thumbObj = v?.default_thumb as { src?: string } | undefined;
    const thumb = String(thumbObj?.src || '').trim();
    if (!id || !title || !isValidThumbUrl(thumb)) continue;

    out.push({
      id,
      title,
      default_thumb: { src: thumb },
      thumbs: Array.isArray(v?.thumbs) ? v.thumbs : undefined,
      length_min: v?.length_min as string | number | undefined,
      length_sec: v?.length_sec as string | number | undefined,
      views: (v?.views as string | number) ?? 0,
      keywords:
        typeof v?.keywords === 'string' && v.keywords.trim()
          ? v.keywords
          : `${tagLabel}, desi, desi mms`,
      embed:
        typeof v?.embed === 'string' && v.embed.startsWith('http')
          ? v.embed
          : `https://www.eporner.com/embed/${id}/`,
      url: `/watch/${id}`,
      rate: typeof v?.rate === 'string' ? v.rate : '4.8',
    });
  }
  return out;
}

async function queryTagApi(
  tagQuery: string,
  apiPage: number,
  perPage: number,
  order: string
): Promise<UnifiedVideo[]> {
  const safeOrder =
    order && order !== 'default'
      ? order === 'most_viewed'
        ? 'most-popular'
        : order
      : 'latest';

  const url = `https://www.eporner.com/api/v2/video/search/?query=${encodeURIComponent(
    tagQuery
  )}&per_page=${perPage}&page=${apiPage}&order=${encodeURIComponent(
    safeOrder
  )}&lq=1&thumbsize=big&format=json`;

  try {
    const res = await fetch(url, {
      // 3-minute edge cache with instant stale-while-revalidate so pages 1..10+ load immediately
      next: { revalidate: 180 },
      signal: AbortSignal.timeout(4000),
      headers: BROWSER_HEADERS,
    });
    if (!res.ok) return [];
    const data = await res.json();
    return normalizeApiVideos(data?.videos, tagQuery);
  } catch {
    return [];
  }
}

/**
 * Builds a deep, deduplicated multi-hundred video pool from your 6 exact Eporner tag sources
 * so Page 1 through Page 10+ are always 100% populated and load instantaneously.
 */
async function buildDeepSixTagPool(
  blockIndex: number,
  order: string = 'latest'
): Promise<UnifiedVideo[]> {
  // Each blockIndex (0 = pages 1-10, 1 = pages 11-20, etc.) pulls up to 100 items per tag (up to 600 unique videos per block)
  const apiPage = Math.max(1, blockIndex + 1);
  const effectiveOrder =
    blockIndex === 0 && (!order || order === 'latest')
      ? 'latest'
      : order && order !== 'latest'
        ? order
        : SORT_ROTATION[blockIndex % SORT_ROTATION.length];

  const batches = await Promise.all(
    ALLOWED_EPORNER_TAGS.map((tag) => queryTagApi(tag.query, apiPage, 100, effectiveOrder))
  );

  // If a deeper block (e.g. apiPage > 1) returned thin results for narrow tags, supplement from 'desi' & 'desi mms' deeper pages
  if (batches.every((b) => b.length === 0) && apiPage > 1) {
    const fallbackBatches = await Promise.all([
      queryTagApi('desi', apiPage, 100, 'latest'),
      queryTagApi('desi mms', apiPage, 100, 'latest'),
    ]);
    batches.push(...fallbackBatches);
  }

  const seenIds = new Set<string>();
  const interleaved: UnifiedVideo[] = [];
  const maxLen = Math.max(0, ...batches.map((b) => b.length));

  for (let i = 0; i < maxLen; i++) {
    for (const batch of batches) {
      const item = batch[i];
      if (!item?.id || seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      interleaved.push(item);
    }
  }

  return interleaved;
}

/**
 * Fetches and interleaves videos strictly from your 6 specified Eporner tag sources.
 * Guarantees at least the first 10 pages (300+ videos) load immediately with zero empty pages.
 */
export async function fetchAllSixEpornerTags(
  page: number = 1,
  limit: number = 30,
  order: string = 'latest'
): Promise<UnifiedVideo[]> {
  const safePage = Math.max(1, page);
  const safeLimit = Math.max(1, limit);

  // Group pages into 10-page blocks (300 videos per block) cached on Vercel Edge so pages 1..10 share one warm cache entry
  const pagesPerBlock = Math.max(1, Math.floor(300 / safeLimit));
  const blockIndex = Math.floor((safePage - 1) / pagesPerBlock);
  const offsetInBlock = ((safePage - 1) % pagesPerBlock) * safeLimit;

  const pool = await buildDeepSixTagPool(blockIndex, order);
  if (pool.length === 0) return [];

  if (offsetInBlock + safeLimit <= pool.length) {
    return pool.slice(offsetInBlock, offsetInBlock + safeLimit);
  }

  // Wrap cleanly within the pool if fewer than 300 unique items exist in this block so no page is ever empty
  const out: UnifiedVideo[] = [];
  for (let i = 0; i < safeLimit; i++) {
    out.push(pool[(offsetInBlock + i) % pool.length]);
  }
  return out;
}

/**
 * Searches strictly inside your 6 specified Eporner tag sources, keeping every search term,
 * category page, and pagination (pages 1..10+) full and fast.
 */
export async function searchInsideSixEpornerTags(
  query: string,
  page: number = 1,
  limit: number = 30
): Promise<UnifiedVideo[]> {
  const clean = query.toLowerCase().trim();
  const safePage = Math.max(1, page);
  const safeLimit = Math.max(1, limit);

  if (!clean || clean === 'all' || clean === 'desi' || clean === 'indian') {
    return fetchAllSixEpornerTags(safePage, safeLimit, 'latest');
  }

  // 1. Filter across the cached 6-tag pool first
  const pool = await buildDeepSixTagPool(0, 'latest');
  const tokens = clean
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const scored = pool
    .map((video) => {
      const hay = `${video.title} ${video.keywords || ''}`.toLowerCase();
      let score = 0;
      if (hay.includes(clean)) score += 20;
      for (const tok of tokens) {
        if (hay.includes(tok)) score += 5;
      }
      return { video, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.video);

  const startIdx = (safePage - 1) * safeLimit;
  if (scored.length >= startIdx + safeLimit) {
    return scored.slice(startIdx, startIdx + safeLimit);
  }

  // 2. Supplement with direct Eporner API query for the exact search/category term & page
  const scopedQuery = /\b(desi|indian|mms)\b/i.test(clean) ? clean : `desi ${clean}`;
  const directMatches = await queryTagApi(scopedQuery, safePage, safeLimit, 'latest');

  const combined: UnifiedVideo[] = [...scored.slice(startIdx)];
  const seen = new Set(combined.map((v) => v.id));

  for (const item of directMatches) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      combined.push(item);
    }
  }

  if (combined.length >= safeLimit) {
    return combined.slice(0, safeLimit);
  }

  // 3. Pad remaining slots from the 6-tag pool at this page offset so pages 1..10 never show empty
  const fallbackSlice = await fetchAllSixEpornerTags(safePage, safeLimit, 'latest');
  for (const item of fallbackSlice) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      combined.push(item);
    }
    if (combined.length >= safeLimit) break;
  }

  return combined.slice(0, safeLimit);
}
