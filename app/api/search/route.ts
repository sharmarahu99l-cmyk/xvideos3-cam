import { searchSmartIndianVideos } from '../../../lib/smartFeed';
import { NextResponse } from 'next/server';
import { searchUnifiedVideos } from '../../../lib/keywordFeed';

export const revalidate = 120;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q')?.trim() || 'desi';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const perPage = Math.min(60, Math.max(10, Number(searchParams.get('per_page')) || 30));
  const order = searchParams.get('order') || '';

  const videos = await searchSmartIndianVideos(q, page, perPage);
  return NextResponse.json(videos, {
    headers: {
      'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600',
    },
  });
}
