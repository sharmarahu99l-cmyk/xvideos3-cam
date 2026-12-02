import catalog from '../data/catalog.json';

export interface CategoryEntry {
  name: string;
  slug: string;
  query: string;
  group?: string;
  thumb?: string;
}

interface ApiThumb {
  width?: number;
  height?: number;
  src?: string;
}

interface ApiVideo {
  id: string;
  default_thumb?: ApiThumb;
  thumbs?: ApiThumb[];
}

export function getAllCatalogCategories(): CategoryEntry[] {
  const seen = new Set<string>();
  const all: CategoryEntry[] = [];

  for (const item of catalog.featured) {
    if (!seen.has(item.slug)) {
      seen.add(item.slug);
      all.push({ ...item, group: 'Featured' });
    }
  }

  for (const group of catalog.groups) {
    for (const item of group.items) {
      if (!seen.has(item.slug)) {
        seen.add(item.slug);
        all.push({ ...item, group: group.title });
      }
    }
  }

  return all;
}

function pickHdLandscapeThumb(video: ApiVideo): string | null {
  const frames: ApiThumb[] = [
    ...(Array.isArray(video.thumbs) ? video.thumbs : []),
    ...(video.default_thumb ? [video.default_thumb] : []),
  ];

  // Require widescreen 16:9 HD frame (width >= 480 and width > height)
  const widescreen = frames.filter(
    (f) =>
      typeof f.src === 'string' &&
      f.src.length > 0 &&
      typeof f.width === 'number' &&
      typeof f.height === 'number' &&
      f.width >= 480 &&
      f.width > f.height
  );

  if (widescreen.length === 0) return null;
  const mid = Math.min(widescreen.length - 1, Math.floor(widescreen.length * 0.45));
  return widescreen[mid].src || widescreen[0].src || null;
}

async function fetchBestDailyCandidates(query: string): Promise<ApiVideo[]> {
  try {
    // Revalidates every 86400s (24 hours) so thumbnails refresh daily with top-rated videos
    const url = `https://www.eporner.com/api/v2/video/search/?query=${encodeURIComponent(
      query
    )}&per_page=15&page=1&thumbsize=big&order=top-weekly&format=json`;
    const res = await fetch(url, { next: { revalidate: 86400 } });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.videos) ? data.videos : [];
  } catch {
    return [];
  }
}

export async function attachDailyHdThumbs<T extends CategoryEntry>(
  categories: T[]
): Promise<Array<T & { thumb: string }>> {
  const usedIds = new Set<string>();
  const usedUrls = new Set<string>();

  // Batch requests in chunks of 15 to avoid upstream rate limits
  const fetched: Array<{ cat: T; videos: ApiVideo[] }> = [];
  for (let i = 0; i < categories.length; i += 15) {
    const slice = categories.slice(i, i + 15);
    const batch = await Promise.all(
      slice.map(async (cat) => ({
        cat,
        videos: await fetchBestDailyCandidates(cat.query || cat.name),
      }))
    );
    fetched.push(...batch);
  }

  return fetched.map(({ cat, videos }) => {
    let thumb = '';
    for (const v of videos) {
      if (!v?.id || usedIds.has(v.id)) continue;
      const candidate = pickHdLandscapeThumb(v);
      if (candidate && !usedUrls.has(candidate)) {
        usedIds.add(v.id);
        usedUrls.add(candidate);
        thumb = candidate;
        break;
      }
    }
    return { ...cat, thumb: thumb || cat.thumb || '' };
  });
}
