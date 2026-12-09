import { NextResponse } from 'next/server';
import { getSimilarIndianVideos, searchSmartIndianVideos } from '../../../lib/smartFeed';

export const revalidate = 120;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = (searchParams.get('mode') || '').trim().toLowerCase();
  const q = searchParams.get('q')?.trim() || '';
  const title = searchParams.get('title')?.trim() || q;
  const keywords = searchParams.get('keywords')?.trim() || '';
  const excludeId = searchParams.get('exclude')?.trim() || '';
  const duration = searchParams.get('duration')?.trim() || '';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const perPage = Math.min(60, Math.max(10, Number(searchParams.get('per_page')) || 30));

  const videos =
    mode === 'similar'
      ? await getSimilarIndianVideos(title, keywords, excludeId, page, perPage, duration)
      : await searchSmartIndianVideos(q || 'desi', page, perPage, excludeId);

  return NextResponse.json(videos, {
    headers: {
      'Cache-Control': 'public, max-age=300, s-maxage=1800, stale-while-revalidate=86400',
    },
  });
}
