'use client';

import { useEffect, useState } from 'react';

const zoomCache = new Map<string, number>();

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
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      if (r < 24 && g < 24 && b < 24) {
        darkPixels++;
      }
    }
    return darkPixels / (h - 4) >= 0.85;
  };

  let leftBars = 0;
  while (leftBars < Math.floor(w * 0.42) && isBlackCol(leftBars)) {
    leftBars++;
  }

  let rightBars = 0;
  while (rightBars < Math.floor(w * 0.42) && isBlackCol(w - 1 - rightBars)) {
    rightBars++;
  }

  const totalBlackCols = leftBars + rightBars;
  // If more than 8% of the width is black sidebars, zoom in so active video fills 100%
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
  loading = 'lazy',
}: {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}) {
  const [zoom, setZoom] = useState<number>(() => zoomCache.get(src) || 1);

  useEffect(() => {
    if (!src) return;
    if (zoomCache.has(src)) {
      setZoom(zoomCache.get(src)!);
      return;
    }

    let cancelled = false;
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
        zoomCache.set(src, finalZoom);
        setZoom(finalZoom);
      } catch {
        zoomCache.set(src, 1);
      }
    };

    return () => {
      cancelled = true;
    };
  }, [src]);

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onLoad={(e) => {
        const el = e.currentTarget;
        if (el.naturalWidth > 0 && el.naturalHeight > 0) {
          const ratio = el.naturalWidth / el.naturalHeight;
          if (ratio < 1.55 && zoom === 1) {
            const quickZoom = Math.min(3.1, Number(((16 / 9) / ratio).toFixed(2)));
            zoomCache.set(src, quickZoom);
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
