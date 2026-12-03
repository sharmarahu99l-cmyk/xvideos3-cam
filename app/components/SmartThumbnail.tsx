'use client';

import { useEffect, useState } from 'react';

const zoomCache = new Map<string, number>();

function readPersistedZoom(src: string): number | undefined {
  if (zoomCache.has(src)) return zoomCache.get(src);
  if (typeof window === 'undefined') return undefined;
  try {
    const saved = sessionStorage.getItem(`tz:${src}`);
    if (saved) {
      const val = Number(saved);
      if (val >= 1) {
        zoomCache.set(src, val);
        return val;
      }
    }
  } catch {}
  return undefined;
}

function savePersistedZoom(src: string, val: number) {
  zoomCache.set(src, val);
  try {
    sessionStorage.setItem(`tz:${src}`, String(val));
  } catch {}
}

function detectPillarboxZoom(img: HTMLImageElement): number {
  const w = 80;
  const h = 45;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return 1;

  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  const isBlackCol = (x: number): boolean => {
    let darkPixels = 0;
    for (let y = 2; y < h - 2; y++) {
      const idx = (y * w + x) * 4;
      if (data[idx] < 24 && data[idx + 1] < 24 && data[idx + 2] < 24) {
        darkPixels++;
      }
    }
    return darkPixels / (h - 4) >= 0.85;
  };

  let leftBars = 0;
  while (leftBars < Math.floor(w * 0.42) && isBlackCol(leftBars)) leftBars++;

  let rightBars = 0;
  while (rightBars < Math.floor(w * 0.42) && isBlackCol(w - 1 - rightBars)) rightBars++;

  const totalBlackCols = leftBars + rightBars;
  if (totalBlackCols >= 6) {
    const activeFraction = Math.max(0.32, (w - totalBlackCols) / w);
    return Math.min(3.1, Number((1.03 / activeFraction).toFixed(2)));
  }

  return 1;
}

export default function SmartThumbnail({
  src,
  alt,
  className = '',
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  const [zoom, setZoom] = useState<number>(() => readPersistedZoom(src) || 1);

  useEffect(() => {
    if (!src) return;
    const cached = readPersistedZoom(src);
    if (cached !== undefined) {
      setZoom(cached);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(() => {
      if (cancelled) return;
      const probe = new Image();
      probe.crossOrigin = 'anonymous';
      probe.src = `/api/thumb-scan?url=${encodeURIComponent(src)}`;

      probe.onload = () => {
        if (cancelled) return;
        try {
          let computed = 1;
          if (probe.naturalWidth > 0 && probe.naturalHeight > 0) {
            const ratio = probe.naturalWidth / probe.naturalHeight;
            if (ratio < 1.55) {
              computed = Math.min(3.1, Number(((16 / 9) / ratio).toFixed(2)));
            }
          }
          const barZoom = detectPillarboxZoom(probe);
          const finalZoom = Math.max(computed, barZoom);
          savePersistedZoom(src, finalZoom);
          setZoom(finalZoom);
        } catch {
          savePersistedZoom(src, 1);
        }
      };
    }, priority ? 1800 : 1200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [src, priority]);

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding={priority ? 'sync' : 'async'}
      referrerPolicy="no-referrer"
      onLoad={(e) => {
        const el = e.currentTarget;
        if (el.naturalWidth > 0 && el.naturalHeight > 0) {
          const ratio = el.naturalWidth / el.naturalHeight;
          if (ratio < 1.55 && zoom === 1) {
            const quickZoom = Math.min(3.1, Number(((16 / 9) / ratio).toFixed(2)));
            savePersistedZoom(src, quickZoom);
            setZoom(quickZoom);
          }
        }
      }}
      style={
        zoom > 1
          ? {
              transform: `scale(${zoom})`,
              transformOrigin: 'center center',
            }
          : undefined
      }
      className={`w-full h-full object-cover object-center rounded-none ${className}`}
    />
  );
}
