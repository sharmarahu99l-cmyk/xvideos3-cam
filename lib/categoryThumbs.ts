import catalog from '../data/catalog.json';

export interface CategoryEntry {
  name: string;
  slug: string;
  query?: string;
  group?: string;
  thumb?: string;
  image?: string;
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

export function isStrictHdWidescreen(t?: ApiThumb | null): boolean {
  if (!t || typeof t.src !== 'string' || !t.src) return false;
  if (typeof t.width !== 'number' || typeof t.height !== 'number' || t.height <= 0) {
    return false;
  }
  // Strictly reject small/vertical mobile thumbnails (204x360, 270x360, etc.)
  // Require full 16:9 HD landscape frames (640x360)
  return t.width >= 600 && t.width / t.height >= 1.6;
}

function pickStrictHdThumb(video: ApiVideo): string | null {
  const frames: ApiThumb[] = [
    ...(Array.isArray(video.thumbs) ? video.thumbs : []),
    ...(video.default_thumb ? [video.default_thumb] : []),
  ];

  // Require the video itself to have true 16:9 HD frames (no vertical/portrait videos)
  const widescreen = frames.filter(isStrictHdWidescreen);
  if (widescreen.length === 0) return null;

  // Pick a bright mid-video frame (45% through) instead of dark frame 1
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
  categories: T[],
  sharedUsedIds = new Set<string>(),
  sharedUsedUrls = new Set<string>()
): Promise<Array<T & { thumb: string; image: string }>> {
  const fetched: Array<{ cat: T; videos: ApiVideo[] }> = [];

  for (let i = 0; i < categories.length; i += 12) {
    const slice = categories.slice(i, i + 12);
    const batch = await Promise.all(
      slice.map(async (cat) => {
        const term = (cat.query || cat.name).trim();
        const page1 = await fetchBestDailyCandidates(term, 1);
        const hasHd = page1.some((v) => pickStrictHdThumb(v) !== null);
        const videos = hasHd
          ? page1
          : [...page1, ...(await fetchBestDailyCandidates(term, 2))];
        return { cat, videos };
      })
    );
    fetched.push(...batch);
  }

  return fetched.map(({ cat, videos }) => {
    let chosen = '';
    for (const v of videos) {
      if (!v?.id || sharedUsedIds.has(v.id)) continue;
      const candidate = pickStrictHdThumb(v);
      if (candidate && !sharedUsedUrls.has(candidate)) {
        sharedUsedIds.add(v.id);
        sharedUsedUrls.add(candidate);
        chosen = candidate;
        break;
      }
    }
    const finalThumb = chosen || cat.thumb || cat.image || '';
    return {
      ...cat,
      thumb: finalThumb,
      image: finalThumb,
    };
  });
}

export async function buildHomepageCatalog() {
  const usedIds = new Set<string>();
  const usedUrls = new Set<string>();

  const preExisting = await attachDailyHdThumbs(catalog.featured, usedIds, usedUrls);
  const groupedSections = await Promise.all(
    catalog.groups.map(async (g) => ({
      title: g.title,
      items: await attachDailyHdThumbs(g.items, usedIds, usedUrls),
    }))
  );
  return { preExisting, groupedSections };
}
