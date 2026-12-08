import manualVideos from '../data/manual-videos.json';
import {
  fetchAllSixEpornerTags,
  searchInsideSixEpornerTags,
} from './epornerTagSource';

export interface UnifiedVideo {
  id: string;
  title: string;
  default_thumb: { src: string };
  thumbs?: Array<{ src?: string; width?: number; height?: number }>;
  length_min?: string | number;
  length_sec?: number | string;
  views?: string | number;
  keywords?: string;
  embed?: string;
  url?: string;
  rate?: string;
}

type ManualVideoEntry = {
  id: string;
  title: string;
  thumb: string;
  embed: string;
  duration?: string;
  views?: string;
  keywords?: string;
  categories?: string[];
};

export function getHourlySeed(): number {
  return Math.floor(Date.now() / 3600000);
}

export function getPinnedVideos(categorySlug?: string): UnifiedVideo[] {
  const list = (Array.isArray(manualVideos) ? manualVideos : []) as ManualVideoEntry[];
  return list
    .filter((m) => m && m.id && m.title && m.thumb && m.embed)
    .filter((m) => {
      if (!categorySlug) return true;
      const slug = categorySlug.toLowerCase().trim();
      const cats = (m.categories || []).map((c) => c.toLowerCase().trim());
      const kws = (m.keywords || '').toLowerCase();
      return cats.includes(slug) || kws.includes(slug.replace(/-/g, ' '));
    })
    .map((m) => ({
      id: m.id,
      title: m.title,
      default_thumb: { src: m.thumb },
      length_min: m.duration || '06:30',
      views: m.views || '25.4K',
      keywords: m.keywords || 'desi mms, viral desi',
      embed: m.embed,
      url: `/watch/${m.id}`,
      rate: '4.9',
    }));
}

/**
 * Searches strictly within your 6 specified Eporner tag pages.
 */
export async function searchUnifiedVideos(
  query: string,
  page = 1,
  perPage = 30,
  _order = ''
): Promise<UnifiedVideo[]> {
  return searchInsideSixEpornerTags(query, page, perPage);
}

/**
 * Feeds Homepage ('main') and Reels ('reels') strictly from your 6 specified Eporner tag pages.
 * Automatically updates every 3 minutes as new videos are added to those Eporner tag URLs.
 */
export async function getHourlyKeywordFeed(
  feedType: 'main' | 'reels',
  page = 1,
  limit = 30,
  _order = ''
): Promise<UnifiedVideo[]> {
  const safePage = Math.max(1, page);
  // Offset Reels slightly on page 1 or keep full fresh pool so both Home & Reels show live 6-tag content
  const fetchLimit = Math.max(limit + 10, 40);
  const tagVideos = await fetchAllSixEpornerTags(safePage, fetchLimit);

  if (feedType === 'reels') {
    return tagVideos.slice(0, limit);
  }

  const pinned = safePage === 1 ? getPinnedVideos() : [];
  const pinnedIds = new Set(pinned.map((p) => p.id));
  return [...pinned, ...tagVideos.filter((v) => !pinnedIds.has(v.id))].slice(0, limit);
}
