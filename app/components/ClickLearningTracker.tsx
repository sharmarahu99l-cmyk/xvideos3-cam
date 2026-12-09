'use client';

import { useEffect } from 'react';
import { recordSearchClick } from '../lib/clickLearning';

export default function ClickLearningTracker() {
  useEffect(() => {
    const onDocumentClick = (e: MouseEvent) => {
      try {
        const target = e.target as HTMLElement | null;
        const anchor = target?.closest('a[href^="/watch/"]') as HTMLAnchorElement | null;
        if (!anchor) return;

        const href = anchor.getAttribute('href') || '';
        const videoId = href.replace(/^\/watch\//, '').split(/[?#]/)[0].trim();
        if (!videoId) return;

        const url = new URL(window.location.href);
        const searchQ = (url.searchParams.get('q') || '').trim();
        let contextQuery = searchQ;

        if (!contextQuery && url.pathname.startsWith('/category/')) {
          contextQuery = decodeURIComponent(url.pathname.replace(/^\/category\//, ''))
            .replace(/-/g, ' ')
            .trim();
        }
        if (!contextQuery && url.pathname === '/') {
          contextQuery = 'indian desi';
        }
        if (!contextQuery) return;

        const title =
          anchor.getAttribute('data-video-title') ||
          anchor.querySelector('h3')?.textContent?.trim() ||
          anchor.querySelector('img')?.getAttribute('alt') ||
          '';
        const keywords = anchor.getAttribute('data-video-keywords') || '';
        const thumb = anchor.querySelector('img')?.getAttribute('src') || '';

        void recordSearchClick(contextQuery, {
          id: videoId,
          title,
          thumb,
          keywords,
        });
      } catch {}
    };

    document.addEventListener('click', onDocumentClick, { capture: true, passive: true });
    return () => document.removeEventListener('click', onDocumentClick, { capture: true });
  }, []);

  return null;
}
