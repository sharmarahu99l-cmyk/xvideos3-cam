'use client';

import { Suspense, useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

function teardownPlayers() {
  if (typeof document === 'undefined') return;

  // Pause & unload all HTML5 <video> elements
  document.querySelectorAll('video').forEach((v) => {
    try {
      v.pause();
      v.currentTime = 0;
      v.removeAttribute('src');
      v.querySelectorAll('source').forEach((s) => s.removeAttribute('src'));
      v.load();
    } catch {}
  });

  // Click close buttons on floating sliders/modals if present
  const closeBtns = document.querySelectorAll(
    '[class*="exo"] [class*="close"], [id*="exo"] [class*="close"], [class*="slider"] [class*="close"], [class*="pop"] [class*="close"], [aria-label*="close" i], [aria-label*="Close" i]'
  );
  closeBtns.forEach((btn) => {
    if (btn instanceof HTMLElement) {
      try { btn.click(); } catch {}
    }
  });

  // Remove floating slider/pre-roll/video containers that float over pages
  document
    .querySelectorAll(
      '[id*="exo_slider"], [class*="exo-slider"], [class*="exo_video_slider"], [class*="vast-slider"], [class*="video-slider"]'
    )
    .forEach((el) => {
      if (el instanceof HTMLElement) {
        try { el.remove(); } catch {}
      }
    });

  // Unload non-essential floating iframes outside main video watch pages
  if (!window.location.pathname.startsWith('/watch/')) {
    document.querySelectorAll('iframe').forEach((frame) => {
      try {
        const rect = frame.getBoundingClientRect();
        const isFloating =
          getComputedStyle(frame).position === 'fixed' ||
          rect.height > 180;
        if (isFloating) {
          frame.setAttribute('src', 'about:blank');
          frame.remove();
        }
      } catch {}
    });
  }
}

function NavPlayerWatcher() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams?.toString() || ''}`;
  const prevKey = useRef(routeKey);

  useEffect(() => {
    if (prevKey.current === routeKey) return;
    prevKey.current = routeKey;
    teardownPlayers();
    const t = setTimeout(teardownPlayers, 150);
    return () => clearTimeout(t);
  }, [routeKey]);

  // Also tear down immediately when user clicks pagination/navigation links
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (href.startsWith('/') || href.startsWith('?')) {
        teardownPlayers();
      }
    };
    document.addEventListener('click', onDocClick, true);
    return () => document.removeEventListener('click', onDocClick, true);
  }, []);

  return null;
}

export default function ClosePlayerOnNav() {
  return (
    <Suspense fallback={null}>
      <NavPlayerWatcher />
    </Suspense>
  );
}
