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

export function isFullWidescreenThumb(t?: ApiThumb | null): boolean {
  if (!t || typeof t.src !== 'string' || !t.src) return false;
  if (typeof t.width !== 'number' || typeof t.height !== 'number' || t.height <= 0) {
    return false;
  }
  // Reject vertical/mobile thumbnails (e.g. 204x360, 270x360); require true 16:9 HD (e.g. 640x360)
  return t.width >= 480 && t.width / t.height >= 1.5;
}

function pickHdLandscapeThumb(video: ApiVideo): string | null {
  const frames: ApiThumb[] = [
    ...(Array.isArray(video.thumbs) ? video.thumbs : []),
    ...(video.default_thumb ? [video.default_thumb] : []),
  ];

  const widescreen = frames.filter(isFullWidescreenThumb);
  if (widescreen.length === 0) return null;

  // Pick a bright mid-clip frame rather than frame 1
  const mid = Math.min(widescreen.length - 1, Math.floor(widescreen.length * 0.45));
  return widescreen[mid].src || widescreen[0].src || null;
}

async function fetchBestDailyCandidates(query: string, page = 1): Promise<ApiVideo[]> {
  try {
    const url = `https://www.eporner.com/api/v2/video/search/?query=${encodeURIComponent(
      query
    )}&per_page=30&page=${page}&thumbsize=big&order=top-weekly&format=json`;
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

  const fetched: Array<{ cat: T; videos: ApiVideo[] }> = [];
  for (let i = 0; i < categories.length; i += 12) {
    const slice = categories.slice(i, i + 12);
    const batch = await Promise.all(
      slice.map(async (cat) => {
        const term = cat.query || cat.name;
        const page1 = await fetchBestDailyCandidates(term, 1);
        const hasLandscape = page1.some((v) => pickHdLandscapeThumb(v) !== null);
        // If page 1 only had mobile vertical clips, fetch page 2 to find a 16:9 HD video
        const videos = hasLandscape
          ? page1
          : [...page1, ...(await fetchBestDailyCandidates(term, 2))];
        return { cat, videos };
      })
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

export async function buildHomepageCatalog() {
  const preExisting = await attachDailyHdThumbs(catalog.featured);
  const groupedSections = await Promise.all(
    catalog.groups.map(async (g) => ({
      title: g.title,
      items: await attachDailyHdThumbs(g.items),
    }))
  );
  return { preExisting, groupedSections };
}
