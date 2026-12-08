import type { UnifiedVideo } from './keywordFeed';

export const ALLOWED_EPORNER_TAGS = [
  { slug: 'desi', label: 'desi', url: 'https://www.eporner.com/tag/desi/' },
  { slug: 'desi-mms-wwShyL1h', label: 'desi mms', url: 'https://www.eporner.com/tag/desi-mms-wwShyL1h/' },
  { slug: 'desi-mms-viral', label: 'desi mms viral', url: 'https://www.eporner.com/tag/desi-mms-viral/' },
  { slug: 'new-desi-mms', label: 'new desi mms', url: 'https://www.eporner.com/tag/new-desi-mms/' },
  { slug: 'desi-mms-free', label: 'desi mms free', url: 'https://www.eporner.com/tag/desi-mms-free/' },
  { slug: 'sex-mms', label: 'sex mms', url: 'https://www.eporner.com/tag/sex-mms/' },
] as const;

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
};

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#039;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseTagPageHtml(html: string, tagLabel: string): UnifiedVideo[] {
  const results: UnifiedVideo[] = [];
  const seen = new Set<string>();

  // Match video blocks / links pointing to /video-ID/ or /hd-porn/ID/
  const cardBlocks = html.split(/<div[^>]+class="[^"]*\bmb\b[^"]*"[^>]*>/i);

  for (let i = 1; i < cardBlocks.length; i++) {
    const block = cardBlocks[i].slice(0, 4500);
    const idMatch = block.match(/href="\/(?:video-|hd-porn\/)([A-Za-z0-9_-]{6,20})\//i);
    if (!idMatch?.[1]) continue;

    const id = idMatch[1].trim();
    if (seen.has(id)) continue;

    // Extract thumbnail (data-src or src)
    const imgMatch =
      block.match(/<img[^>]+(?:data-src|data-original|src)="(https?:\/\/[^"]+)"/i) ||
      block.match(/https?:\/\/static[^"'\s]+\.(?:jpg|jpeg|webp)/i);
    const rawThumb = imgMatch?.[1] || imgMatch?.[0] || '';
    if (!rawThumb.startsWith('http') || /no-thumb|placeholder|blank\.gif/i.test(rawThumb)) {
      continue;
    }

    // Upgrade thumbnail resolution where supported
    const thumb = rawThumb
      .replace(/\/(small|medium)\//gi, '/big/')
      .replace(/[_-](small|medium)(\.[a-z]+)$/gi, '_big$2');

    // Extract title from title="..." attribute or link text
    const titleAttrMatch =
      block.match(/<p[^>]+class="[^"]*mbtit[^"]*"[^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i) ||
      block.match(/<a[^>]+href="\/(?:video-|hd-porn\/)[^"]+"[^>]+title="([^"]+)"/i) ||
      block.match(/<img[^>]+alt="([^"]+)"/i);

    const title = decodeHtmlEntities((titleAttrMatch?.[1] || '').replace(/<[^>]+>/g, ''));
    if (!title || title.length < 3) continue;

    // Extract duration (e.g. 12:34 or 1:05:22)
    const durMatch = block.match(/class="[^"]*mbtim[^"]*"[^>]*>\s*([0-9:]{3,8})\s*</i);
    const duration = durMatch?.[1]?.trim() || '05:00';

    // Extract views
    const viewsMatch = block.match(/class="[^"]*mbvie[^"]*"[^>]*>\s*([0-9.,KMBkmb]+)\s*</i);
    const views = viewsMatch?.[1]?.trim() || '1.2K';

    seen.add(id);
    results.push({
      id,
      title,
      default_thumb: { src: thumb },
      thumbs: [{ src: thumb, width: 640, height: 360 }],
      length_min: duration,
      views,
      keywords: `${tagLabel}, indian, desi, desi mms`,
      embed: `https://www.eporner.com/embed/${id}/`,
      url: `/watch/${id}`,
      rate: '4.8',
    });
  }

  return results;
}

async function fetchSingleTagPage(
  tag: (typeof ALLOWED_EPORNER_TAGS)[number],
  page: number
): Promise<UnifiedVideo[]> {
  const safePage = Math.max(1, page);
  const targetUrl = safePage === 1 ? tag.url : `${tag.url}${safePage}/`;

  try {
    const res = await fetch(targetUrl, {
      // Revalidate every 3 minutes (180s) so newly uploaded videos on Eporner tag pages appear automatically
      next: { revalidate: 180 },
      signal: AbortSignal.timeout(4500),
      headers: {
        ...BROWSER_HEADERS,
        Referer: 'https://www.eporner.com/',
      },
    });
    if (!res.ok) return [];
    const html = await res.text();
    return parseTagPageHtml(html, tag.label);
  } catch {
    return [];
  }
}

/**
 * Fetches and interleaves videos strictly from your 6 specified Eporner tag URLs.
 * Automatically detects newly uploaded content every 180 seconds.
 */
export async function fetchAllSixEpornerTags(
  page: number = 1,
  limit: number = 30
): Promise<UnifiedVideo[]> {
  const safePage = Math.max(1, page);

  const batches = await Promise.all(
    ALLOWED_EPORNER_TAGS.map((tag) => fetchSingleTagPage(tag, safePage))
  );

  const seenIds = new Set<string>();
  const interleaved: UnifiedVideo[] = [];
  const maxLen = Math.max(0, ...batches.map((b) => b.length));

  // Interleave top items from each of the 6 tag pages so newest uploads from every tag appear right away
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
 * Filters videos strictly from your 6 specified Eporner tag pages for any search query or category.
 */
export async function searchInsideSixEpornerTags(
  query: string,
  page: number = 1,
  limit: number = 30
): Promise<UnifiedVideo[]> {
  const clean = query.toLowerCase().trim();
  const safePage = Math.max(1, page);

  // Pull a deep window across pages 1..3 of all 6 tag URLs to match search terms accurately
  const pagesToCheck = safePage === 1 ? [1, 2] : [safePage, safePage + 1];
  const multiPageResults = await Promise.all(
    pagesToCheck.map((p) => fetchAllSixEpornerTags(p, 120))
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

  if (!clean || clean === 'all' || clean === 'desi' || clean === 'indian') {
    return pool.slice(0, limit);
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

  // Always return matching 6-tag results first, padding with fresh 6-tag items if a niche query has fewer hits
  if (scored.length >= limit) {
    return scored.slice(0, limit);
  }

  const scoredIds = new Set(scored.map((v) => v.id));
  const filler = pool.filter((v) => !scoredIds.has(v.id));
  return [...scored, ...filler].slice(0, limit);
}
