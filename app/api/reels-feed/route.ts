import { NextRequest, NextResponse } from 'next/server';
import { getHourlyKeywordFeed, searchUnifiedVideos } from '../../../lib/keywordFeed';

export const revalidate = 180;

export interface ReelItem {
  id: string;
  title: string;
  default_thumb: { src: string };
  length_min?: string | number;
  length_sec?: number | string;
  views?: string | number;
  keywords?: string;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawQuery = (searchParams.get('q') || '').trim().toLowerCase();
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const orderingParam = searchParams.get('order') || 'latest';

  const order =
    orderingParam === 'rating' || orderingParam === 'top-rated'
      ? 'top-rated'
      : orderingParam === 'mostviewed' || orderingParam === 'most-popular'
        ? 'most-popular'
        : 'latest';

  const items =
    !rawQuery || rawQuery === 'desi' || rawQuery === 'reels'
      ? await getHourlyKeywordFeed('reels', page, 18, order)
      : await searchUnifiedVideos(rawQuery, page, 18, order);

  const out: ReelItem[] = items.map((v) => ({
    id: v.id,
    title: v.title,
    default_thumb: v.default_thumb,
    length_min: v.length_min,
    length_sec: v.length_sec,
    views: v.views ?? 0,
    keywords: v.keywords || 'desi mms, viral desi, indiansexvideo.tv',
  }));

  return NextResponse.json(out, {
    headers: {
      'Cache-Control': 'public, max-age=120, s-maxage=180, stale-while-revalidate=600',
    },
  });
}
