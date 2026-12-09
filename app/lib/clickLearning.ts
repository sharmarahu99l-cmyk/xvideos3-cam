import { supabase } from './supabase';

export interface LearnedVideoItem {
  id: string;
  title: string;
  length_min?: string;
  views?: number;
  rate?: string;
  url: string;
  embed: string;
  default_thumb: { src: string };
  keywords?: string;
}

function normalizeKey(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s+-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

function isCleanThumb(src: string): boolean {
  const s = (src || '').trim().toLowerCase();
  return (
    s.startsWith('http') &&
    !s.includes('no-thumb') &&
    !s.includes('placeholder') &&
    !s.includes('blank.gif')
  );
}

export async function recordSearchClick(
  rawQuery: string,
  video: {
    id: string;
    title?: string;
    thumb?: string;
    keywords?: string;
    length_min?: string;
  }
): Promise<void> {
  if (!supabase || !video?.id) return;
  const queryKey = normalizeKey(rawQuery);
  const videoId = String(video.id).trim();
  if (!queryKey || !videoId) return;

  try {
    const { data: existing } = await supabase
      .from('search_click_scores')
      .select('clicks, title, thumb, keywords, length_min')
      .eq('query_key', queryKey)
      .eq('video_id', videoId)
      .maybeSingle();

    if (existing) {
      await supabase
        .from('search_click_scores')
        .update({
          clicks: (Number(existing.clicks) || 1) + 1,
          title: video.title?.trim() || existing.title || '',
          thumb: isCleanThumb(video.thumb || '') ? video.thumb!.trim() : existing.thumb || '',
          keywords: video.keywords?.trim() || existing.keywords || '',
          length_min: video.length_min?.trim() || existing.length_min || '',
          updated_at: new Date().toISOString(),
        })
        .eq('query_key', queryKey)
        .eq('video_id', videoId);
    } else if (video.title && isCleanThumb(video.thumb || '')) {
      await supabase.from('search_click_scores').insert({
        query_key: queryKey,
        video_id: videoId,
        title: video.title.trim().slice(0, 200),
        thumb: video.thumb!.trim(),
        keywords: (video.keywords || '').trim().slice(0, 250),
        length_min: (video.length_min || '').trim().slice(0, 20),
        clicks: 1,
        updated_at: new Date().toISOString(),
      });
    }
  } catch {}
}

export async function recordCoWatchPair(
  sourceId: string,
  target: {
    id: string;
    title?: string;
    thumb?: string;
    keywords?: string;
    length_min?: string;
  }
): Promise<void> {
  if (!supabase || !sourceId || !target?.id) return;
  const src = String(sourceId).trim();
  const dst = String(target.id).trim();
  if (!src || !dst || src === dst) return;

  try {
    const { data: existing } = await supabase
      .from('cowatch_pairs')
      .select('weight, title, thumb, keywords, length_min')
      .eq('source_id', src)
      .eq('target_id', dst)
      .maybeSingle();

    if (existing) {
      await supabase
        .from('cowatch_pairs')
        .update({
          weight: (Number(existing.weight) || 1) + 1,
          title: target.title?.trim() || existing.title || '',
          thumb: isCleanThumb(target.thumb || '') ? target.thumb!.trim() : existing.thumb || '',
          keywords: target.keywords?.trim() || existing.keywords || '',
          length_min: target.length_min?.trim() || existing.length_min || '',
          updated_at: new Date().toISOString(),
        })
        .eq('source_id', src)
        .eq('target_id', dst);
    } else if (target.title && isCleanThumb(target.thumb || '')) {
      await supabase.from('cowatch_pairs').insert({
        source_id: src,
        target_id: dst,
        title: target.title.trim().slice(0, 200),
        thumb: target.thumb!.trim(),
        keywords: (target.keywords || '').trim().slice(0, 250),
        length_min: (target.length_min || '').trim().slice(0, 20),
        weight: 1,
        updated_at: new Date().toISOString(),
      });
    }
  } catch {}
}

export async function fetchLearnedSearchVideos(
  rawQuery: string,
  limit: number = 12
): Promise<LearnedVideoItem[]> {
  if (!supabase) return [];
  const queryKey = normalizeKey(rawQuery);
  if (!queryKey) return [];

  try {
    const { data, error } = await supabase
      .from('search_click_scores')
      .select('video_id, title, thumb, keywords, length_min, clicks')
      .eq('query_key', queryKey)
      .gte('clicks', 1)
      .order('clicks', { ascending: false })
      .limit(limit);

    if (error || !Array.isArray(data)) return [];

    return data
      .filter((row) => row?.video_id && row?.title && isCleanThumb(row?.thumb || ''))
      .map((row) => ({
        id: String(row.video_id),
        title: String(row.title),
        default_thumb: { src: String(row.thumb) },
        length_min: row.length_min ? String(row.length_min) : undefined,
        keywords: row.keywords ? String(row.keywords) : queryKey,
        embed: `https://www.eporner.com/embed/${encodeURIComponent(String(row.video_id))}/`,
        url: `/watch/${encodeURIComponent(String(row.video_id))}`,
        rate: '4.9',
      }));
  } catch {
    return [];
  }
}

export async function fetchLearnedCoWatchVideos(
  sourceId: string,
  limit: number = 12
): Promise<LearnedVideoItem[]> {
  if (!supabase || !sourceId) return [];
  const src = String(sourceId).trim();
  if (!src) return [];

  try {
    const { data, error } = await supabase
      .from('cowatch_pairs')
      .select('target_id, title, thumb, keywords, length_min, weight')
      .eq('source_id', src)
      .gte('weight', 1)
      .order('weight', { ascending: false })
      .limit(limit);

    if (error || !Array.isArray(data)) return [];

    return data
      .filter((row) => row?.target_id && row?.title && isCleanThumb(row?.thumb || ''))
      .map((row) => ({
        id: String(row.target_id),
        title: String(row.title),
        default_thumb: { src: String(row.thumb) },
        length_min: row.length_min ? String(row.length_min) : undefined,
        keywords: row.keywords ? String(row.keywords) : 'indian, desi',
        embed: `https://www.eporner.com/embed/${encodeURIComponent(String(row.target_id))}/`,
        url: `/watch/${encodeURIComponent(String(row.target_id))}`,
        rate: '4.9',
      }));
  } catch {
    return [];
  }
}
