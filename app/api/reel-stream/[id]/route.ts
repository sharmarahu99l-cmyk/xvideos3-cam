import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  Accept: 'application/json, text/html, */*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
};

const mp4Cache = new Map<string, { url: string; expiresAt: number }>();

function computeEpornerHash(vid: string): string {
  const md5 = crypto.createHash('md5').update(vid).digest('hex');
  let out = '';
  for (let i = 0; i < 32; i += 8) {
    out += parseInt(md5.slice(i, i + 8), 16).toString(36);
  }
  return out;
}

function pickBestMp4FromDefinitions(
  defs: Array<{ format?: string; quality?: string | number; videoUrl?: string }>
): string | null {
  const mp4s = defs.filter(
    (d) =>
      d &&
      (d.format === 'mp4' || String(d.videoUrl || '').includes('.mp4')) &&
      typeof d.videoUrl === 'string' &&
      d.videoUrl.startsWith('http')
  );
  if (mp4s.length === 0) return null;

  for (const q of ['480', '720', '360', '240', '1080']) {
    const match = mp4s.find((d) => String(d.quality || '').includes(q));
    if (match?.videoUrl) return match.videoUrl.replace(/\\\//g, '/');
  }
  return mp4s[0].videoUrl!.replace(/\\\//g, '/');
}

async function resolveEpornerMp4(rawId: string): Promise<string | null> {
  const cleanId = rawId.replace(/^ep_/, '').trim();
  const embedUrl = `https://www.eporner.com/embed/${encodeURIComponent(cleanId)}/`;

  // 1. Direct XHR JSON resolver using Eporner's MD5 base-36 hash algorithm
  try {
    const hash = computeEpornerHash(cleanId);
    const xhrUrl = `https://www.eporner.com/xhr/video/${encodeURIComponent(
      cleanId
    )}?hash=${encodeURIComponent(hash)}&domain=www.eporner.com&fallback=false&embed=true&supportedFormats=mp4`;

    const xhrRes = await fetch(xhrUrl, {
      headers: {
        ...BROWSER_HEADERS,
        Referer: embedUrl,
        'X-Requested-With': 'XMLHttpRequest',
      },
      signal: AbortSignal.timeout(4500),
      cache: 'no-store',
    });

    if (xhrRes.ok) {
      const json = await xhrRes.json();
      const mp4Map = json?.sources?.mp4;
      if (mp4Map && typeof mp4Map === 'object') {
        const keys = Object.keys(mp4Map);
        const bestKey =
          keys.find((k) => k.includes('480')) ||
          keys.find((k) => k.includes('720')) ||
          keys.find((k) => k.includes('360')) ||
          keys[0];
        const src = bestKey ? mp4Map[bestKey]?.src : null;
        if (typeof src === 'string' && src.startsWith('http')) {
          return src.replace(/\\\//g, '/');
        }
      }
    }
  } catch {}

  // 2. Fallback: parse embed HTML directly
  try {
    const res = await fetch(embedUrl, {
      headers: { ...BROWSER_HEADERS, Referer: 'https://www.eporner.com/' },
      signal: AbortSignal.timeout(4500),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const html = await res.text();
    const matches = html.match(/https?:\/\/[^"'\s\\]+\.mp4(?:\?[^"'\s\\]*)?/gi);
    if (matches && matches.length > 0) {
      const sorted = [...matches].sort((a, b) => {
        const score = (u: string) =>
          u.includes('480p') ? 3 : u.includes('720p') ? 2 : u.includes('360p') ? 1 : 0;
        return score(b) - score(a);
      });
      return sorted[0].replace(/\\\//g, '/').replace(/\\u0026/g, '&');
    }
  } catch {}

  return null;
}

async function resolveRedTubeMp4(rawId: string): Promise<string | null> {
  const cleanNum = rawId.replace(/^rt_/, '');
  const pageUrl = `https://www.redtube.com/${encodeURIComponent(cleanNum)}`;
  try {
    const res = await fetch(pageUrl, {
      headers: { ...BROWSER_HEADERS, Referer: 'https://www.redtube.com/' },
      signal: AbortSignal.timeout(4500),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const html = await res.text();
    const defsMatch = html.match(/mediaDefinitions\s*[:=]\s*(\[[\s\S]*?\])\s*[,;]/);
    if (defsMatch?.[1]) {
      const parsed = JSON.parse(defsMatch[1]);
      if (Array.isArray(parsed)) return pickBestMp4FromDefinitions(parsed);
    }
  } catch {}
  return null;
}

async function resolveStreamUrl(id: string): Promise<string | null> {
  const now = Date.now();
  const cached = mp4Cache.get(id);
  if (cached && cached.expiresAt > now) return cached.url;

  const url = id.startsWith('rt_')
    ? await resolveRedTubeMp4(id)
    : await resolveEpornerMp4(id);

  if (url) {
    mp4Cache.set(id, { url, expiresAt: now + 1800_000 });
  }
  return url;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const cleanId = decodeURIComponent(id || '').trim();
  if (!cleanId) {
    return NextResponse.json({ url: null }, { status: 400 });
  }

  const streamUrl = await resolveStreamUrl(cleanId);
  const mode = req.nextUrl.searchParams.get('mode');

  if (mode === 'json') {
    return NextResponse.json(
      { url: streamUrl },
      {
        headers: {
          'Cache-Control': 'public, max-age=600, s-maxage=1800',
        },
      }
    );
  }

  if (!streamUrl) {
    return new NextResponse('Stream not found', { status: 404 });
  }

  // 302 redirect directly to CDN MP4 so Vercel never hits its 4.5MB serverless limit
  return NextResponse.redirect(streamUrl, 302);
}
