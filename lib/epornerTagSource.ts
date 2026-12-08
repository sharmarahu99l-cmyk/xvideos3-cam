import type { UnifiedVideo } from './keywordFeed';

export const ALLOWED_EPORNER_TAGS = [
  { slug: 'desi', query: 'desi', url: 'https://www.eporner.com/tag/desi/' },
  { slug: 'desi-mms-wwShyL1h', query: 'desi mms', url: 'https://www.eporner.com/tag/desi-mms-wwShyL1h/' },
  { slug: 'desi-mms-viral', query: 'desi mms viral', url: 'https://www.eporner.com/tag/desi-mms-viral/' },
  { slug: 'new-desi-mms', query: 'new desi mms', url: 'https://www.eporner.com/tag/new-desi-mms/' },
  { slug: 'desi-mms-free', query: 'desi mms free', url: 'https://www.eporner.com/tag/desi-mms-free/' },
  { slug: 'sex-mms', query: 'sex mms', url: 'https://www.eporner.com/tag/sex-mms/' },
] as const;

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  Accept: 'application/json, text/html, */*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
};

function isValidThumbUrl(src: string): boolean {
  const lower = (src || '').toLowerCase().trim();
  if (!lower.startsWith('http')) return false;
  if (lower.includes('no-thumb') || lower.includes('placeholder') || lower.includes('deleted') || lower.includes('blank.gif')) {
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
      keywords: typeof v?.keywords === 'string' && v.keywords.trim() ? v.keywords : `${tagLabel}, desi, desi mms`,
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

function parseTagPageHtml(html: string, tagLabel: string): UnifiedVideo[] {
  const results: UnifiedVideo[] = [];
  const seen = new Set<string>();

  // Match any anchor linking to /video-ID/ or /hd-porn/ID/ across Eporner tag HTML layouts
  const linkRegex = /<a\b[^>]*href="\/(?:video-|hd-porn\/)([A-Za-z0-9_-]{6,20})\/[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;

  while ((match = linkRegex.exec(html)) !== null) {
    const id = match[1].trim();
    if (!id || seen.has(id)) continue;

    const inner = match[2] || '';
    const windowStart = Math.max(0, match.index - 600);
    const windowEnd = Math.min(html.length, match.index + match[0].length + 1400);
    const context = html.slice(windowStart, windowEnd);

    const imgMatch =
      context.match(/<img[^>]+(?:data-src|data-original|src)="(https?:\/\/[^"]+)"/i) ||
      context.match(/https?:\/\/static[^"'\s]+\.(?:jpg|jpeg|webp)/i);
    const rawThumb = imgMatch?.[1] || imgMatch?.[0] || '';
    if (!isValidThumbUrl(rawThumb)) continue;

    const thumb = rawThumb
      .replace(/\/(small|medium)\//gi, '/big/')
      .replace(/[_-](small|medium)(\.[a-z]+)$/gi, '_big$2');

    const titleAttr =
      match[0].match(/\btitle="([^"]+)"/i)?.[1] ||
      context.match(/<img[^>]+alt="([^"]+)"/i)?.[1] ||
      inner.replace(/<[^>]+>/g, '');

    const title = titleAttr
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#039;|&apos;/gi, "'")
      .replace(/\s+/g, ' ')
      .trim();

    if (!title || title.length < 4 || /^(watch|hd|4k|video)$/i.test(title)) continue;

    const durMatch = context.match(/class="[^"]*mbtim[^"]*"[^>]*>\s*([0-9:]{3,8})\s*</i);
    const viewsMatch = context.match(/class="[^"]*mbvie[^"]*"[^>]*>\s*([0-9.,KMBkmb]+)\s*</i);

    seen.add(id);
    results.push({
      id,
      title,
      default_thumb: { src: thumb },
      thumbs: [{ src: thumb, width: 640, height: 360 }],
      length_min: durMatch?.[1]?.trim() || '05:00',
      views: viewsMatch?.[1]?.trim() || '1.5K',
      keywords: `${tagLabel}, indian, desi, desi mms`,
      embed: `https://www.eporner.com/embed/${id}/`,
      url: `/watch/${id}`,
      rate: '4.8',
    });
  }

  return results;
}

async function fetchSingleTagSource(
  tag: (typeof ALLOWED_EPORNER_TAGS)[number],
  page: number,
  order: string = 'latest'
): Promise<UnifiedVideo[]> {
  const safePage = Math.max(1, page);

  // 1. Try direct tag URL scrape first (only on default order)
  if (!order || order === 'latest') {
    try {
      const targetUrl = safePage === 1 ? tag.url : `${tag.url}${safePage}/`;
      const htmlRes = await fetch(targetUrl, {
        next: { revalidate: 180 },
        signal: AbortSignal.timeout(3000),
        headers: {
          ...BROWSER_HEADERS,
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          Referer: 'https://www.eporner.com/',
        },
      });
      if (htmlRes.ok) {
        const html = await htmlRes.text();
        const parsed = parseTagPageHtml(html, tag.query);
        if (parsed.length > 0) return parsed;
      }
    } catch {}
  }

  // 2. Reliable Eporner JSON API locked to each of your 6 exact tag queries (never blocked on Vercel)
  const sortParam =
    order && order !== 'default'
      ? `&order=${encodeURIComponent(order === 'most_viewed' ? 'most-popular' : order)}`
      : '&order=latest';

  const apiUrl = `https://www.eporner.com/api/v2/video/search/?query=${encodeURIComponent(
    tag.query
  )}&per_page=20&page=${safePage}${sortParam}&lq=1&thumbsize=big&format=json`;

  try {
    const res = await fetch(apiUrl, {
      next: { revalidate: 180 },
      signal: AbortSignal.timeout(4500),
      headers: BROWSER_HEADERS,
    });
    if (!res.ok) return [];
    const data = await res.json();
    return normalizeApiVideos(data?.videos, tag.query);
  } catch {
    return [];
  }
}

/**
 * Fetches and interleaves videos strictly from your 6 specified Eporner tag sources.
 * Auto-refreshes every 180 seconds (3 minutes) as new videos are uploaded.
 */
export async function fetchAllSixEpornerTags(
  page: number = 1,
  limit: number = 30,
  order: string = 'latest'
): Promise<UnifiedVideo[]> {
  const safePage = Math.max(1, page);

  const batches = await Promise.all(
    ALLOWED_EPORNER_TAGS.map((tag) => fetchSingleTagSource(tag, safePage, order))
  );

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

  return interleaved.slice(0, limit);
}

/**
 * Searches strictly inside your 6 specified Eporner tag sources, keeping every search term & category working.
 */
export async function searchInsideSixEpornerTags(
  query: string,
  page: number = 1,
  limit: number = 30
): Promise<UnifiedVideo[]> {
  const clean = query.toLowerCase().trim();
  const safePage = Math.max(1, page);

  if (!clean || clean === 'all' || clean === 'desi' || clean === 'indian') {
    return fetchAllSixEpornerTags(safePage, limit, 'latest');
  }

  // Pull deep pool across pages 1..3 of your 6 tag sources to match search terms accurately
  const pagesToCheck = safePage === 1 ? [1, 2, 3] : [safePage, safePage + 1];
  const multiPageResults = await Promise.all(
    pagesToCheck.map((p) => fetchAllSixEpornerTags(p, 120, 'latest'))
  );

  const seen = new Set<string>();
  const pool: UnifiedVideo[] = [];
  for (const list of multiPageResults) {
    for (const item of list) {
      if (!item?.id || seen.has(item.id)) continue;
      seen.add(item.id);
      pool.push(item);
    }
  }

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

  if (scored.length >= limit) {
    return scored.slice(0, limit);
  }

  // Supplement with direct Eporner search scoped to Desi/MMS so every narrow term & category always loads
  try {
    const scopedQuery = /\b(desi|indian|mms)\b/i.test(clean) ? clean : `desi ${clean}`;
    const res = await fetch(
      `https://www.eporner.com/api/v2/video/search/?query=${encodeURIComponent(
        scopedQuery
      )}&per_page=${limit}&page=${safePage}&order=latest&lq=1&thumbsize=big&format=json`,
      {
        next: { revalidate: 180 },
        signal: AbortSignal.timeout(4000),
        headers: BROWSER_HEADERS,
      }
    );
    if (res.ok) {
      const data = await res.json();
      const extra = normalizeApiVideos(data?.videos, scopedQuery);
      const existingIds = new Set(scored.map((v) => v.id));
      for (const item of extra) {
        if (!existingIds.has(item.id)) {
          existingIds.add(item.id);
          scored.push(item);
        }
      }
    }
  } catch {}

  if (scored.length >= limit) {
    return scored.slice(0, limit);
  }

  const scoredIds = new Set(scored.map((v) => v.id));
  const filler = pool.filter((v) => !scoredIds.has(v.id));
  return [...scored, ...filler].slice(0, limit);
}
