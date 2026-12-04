'use client';

import { Suspense, useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

function stopFloatingPlayers() {
  if (typeof document === 'undefined') return;

  document.querySelectorAll('video').forEach((v) => {
    try {
      v.pause();
      v.currentTime = 0;
      v.removeAttribute('src');
      v.querySelectorAll('source').forEach((s) => s.removeAttribute('src'));
      v.load();
    } catch {}
  });

  document
    .querySelectorAll(
      '[id*="exo_slider"], [class*="exo-slider"], [class*="exo_video_slider"], [class*="vast-slider"]'
    )
    .forEach((el) => {
      if (el instanceof HTMLElement) {
        try { el.remove(); } catch {}
      }
    });
}

function NavPlayerWatcher() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams?.toString() || ''}`;
  const prevKey = useRef(routeKey);

  useEffect(() => {
    if (prevKey.current === routeKey) return;
    prevKey.current = routeKey;
    stopFloatingPlayers();
  }, [routeKey]);

  return null;
}

export default function ClosePlayerOnNav() {
  return (
    <Suspense fallback={null}>
      <NavPlayerWatcher />
    </Suspense>
  );
}
