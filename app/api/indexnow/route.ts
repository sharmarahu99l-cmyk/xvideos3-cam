import { NextResponse } from 'next/server';
import { ALL_CATEGORIES, toCategorySlug } from '../../lib/seoData';

const HOST = 'indiansexvideo.tv';
const KEY = '98d6a976191c6c873b8843755a32c4cf';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

function buildPriorityUrls(): string[] {
  const core = [
    'https://indiansexvideo.tv/',
    'https://indiansexvideo.tv/web-series',
    'https://indiansexvideo.tv/categories',
    'https://indiansexvideo.tv/pornstars',
    'https://indiansexvideo.tv/reels',
    'https://indiansexvideo.tv/reels/indian-sex-reels',
    'https://indiansexvideo.tv/reels/desi-sex-reels',
    'https://indiansexvideo.tv/viral-desi-mms',
    'https://indiansexvideo.tv/trending/desi-mms',
    'https://indiansexvideo.tv/trending/desi-leaked-videos',
    'https://indiansexvideo.tv/trending/desi-village-girls',
    'https://indiansexvideo.tv/how-to-safely-stream-adult-videos-online',
  ];

  const categoryUrls = (Array.isArray(ALL_CATEGORIES) ? ALL_CATEGORIES : [])
    .slice(0, 35)
    .map((c) => `https://indiansexvideo.tv/category/${toCategorySlug(c)}`);

  return Array.from(new Set([...core, ...categoryUrls]));
}

export async function POST(request: Request) {
  let urls = buildPriorityUrls();
  try {
    const body = await request.json();
    if (Array.isArray(body?.urls) && body.urls.length > 0) {
      urls = body.urls;
    }
  } catch {}

  const [indexNowRes, webSubRes] = await Promise.allSettled([
    fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: HOST,
        key: KEY,
        keyLocation: KEY_LOCATION,
        urlList: urls,
      }),
    }),
    fetch('https://pubsubhubbub.appspot.com/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        'hub.mode': 'publish',
        'hub.url': 'https://indiansexvideo.tv/api/feed.xml',
      }).toString(),
    }),
  ]);

  const indexNowStatus =
    indexNowRes.status === 'fulfilled' ? indexNowRes.value.status : 0;
  const webSubStatus =
    webSubRes.status === 'fulfilled' ? webSubRes.value.status : 0;

  return NextResponse.json({
    ok: indexNowStatus >= 200 && indexNowStatus < 300,
    indexNowStatus,
    webSubStatus,
    submitted: urls.length,
    keyLocation: KEY_LOCATION,
  });
}

export async function GET() {
  return POST(new Request('https://indiansexvideo.tv/api/indexnow', { method: 'POST' }));
}
