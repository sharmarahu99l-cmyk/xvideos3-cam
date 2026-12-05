import { NextResponse } from 'next/server';

const HOST = 'indiansexvideo.tv';
const KEY = '98d6a976191c6c873b8843755a32c4cf';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const DEFAULT_URLS = [
  'https://indiansexvideo.tv/',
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

export async function POST(request: Request) {
  let urls = DEFAULT_URLS;
  try {
    const body = await request.json();
    if (Array.isArray(body?.urls) && body.urls.length > 0) {
      urls = body.urls;
    }
  } catch {
    // Use DEFAULT_URLS when called without a JSON body
  }

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList: urls,
    }),
  });

  return NextResponse.json({
    ok: res.ok,
    status: res.status,
    submitted: urls.length,
    keyLocation: KEY_LOCATION,
  });
}

export async function GET() {
  return POST(new Request('https://indiansexvideo.tv/api/indexnow', { method: 'POST' }));
}
