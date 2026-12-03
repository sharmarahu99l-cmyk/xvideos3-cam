'use client';

import { useEffect, useRef, useState } from 'react';

const zoomCache = new Map<string, number>();
let activeScans = 0;
const scanQueue: Array<() => void> = [];

function pumpQueue() {
  while (activeScans < 2 && scanQueue.length > 0) {
    const next = scanQueue.shift();
    if (next) next();
  }
}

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
  const w = 64;
  const h = 36;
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
  if (totalBlackCols >= 5) {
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
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!src) return;
    const cached = readPersistedZoom(src);
    if (cached !== undefined) {
      setZoom(cached);
      return;
    }

    let cancelled = false;
    let observer: IntersectionObserver | null = null;
    let delayTimer: ReturnType<typeof setTimeout> | null = null;

    const enqueueScan = () => {
      if (cancelled || zoomCache.has(src)) return;
      scanQueue.push(() => {
        if (cancelled || zoomCache.has(src)) {
          pumpQueue();
          return;
        }
        activeScans++;
        const probe = new Image();
        probe.crossOrigin = 'anonymous';
        probe.src = `/api/thumb-scan?url=${encodeURIComponent(src)}`;

        const finish = (val: number) => {
          activeScans = Math.max(0, activeScans - 1);
          savePersistedZoom(src, val);
          if (!cancelled) setZoom(val);
          pumpQueue();
        };

        probe.onload = () => {
          try {
            let computed = 1;
            if (probe.naturalWidth > 0 && probe.naturalHeight > 0) {
              const ratio = probe.naturalWidth / probe.naturalHeight;
              if (ratio < 1.55) {
                computed = Math.min(3.1, Number(((16 / 9) / ratio).toFixed(2)));
              }
            }
            const barZoom = detectPillarboxZoom(probe);
            finish(Math.max(computed, barZoom));
          } catch {
            finish(1);
          }
        };

        probe.onerror = () => finish(1);
      });
      pumpQueue();
    };

    // Wait until after initial LCP/hydration window before scanning visible thumbnails
    delayTimer = setTimeout(() => {
      if (cancelled) return;
      const el = imgRef.current;
      if (!el || typeof IntersectionObserver === 'undefined') {
        enqueueScan();
        return;
      }
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            observer?.disconnect();
            enqueueScan();
          }
        },
        { rootMargin: '150px' }
      );
      observer.observe(el);
    }, 3200);

    return () => {
      cancelled = true;
      if (delayTimer) clearTimeout(delayTimer);
      observer?.disconnect();
    };
  }, [src]);

  return (
    <img
      ref={imgRef}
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
