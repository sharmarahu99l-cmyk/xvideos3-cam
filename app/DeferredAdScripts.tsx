'use client';

import { useEffect } from 'react';

export default function DeferredAdScripts() {
  useEffect(() => {
    let loaded = false;

    const loadProviders = () => {
      if (loaded) return;
      loaded = true;
      cleanup();

      const urls = [
        'https://a.magsrv.com/ad-provider.js',
        'https://a.pemsrv.com/ad-provider.js',
      ];

      urls.forEach((src) => {
        if (document.querySelector(`script[src="${src}"]`)) return;
        const s = document.createElement('script');
        s.async = true;
        s.type = 'application/javascript';
        s.src = src;
        document.body.appendChild(s);
      });
    };

    const events = ['scroll', 'touchstart', 'mousemove', 'click', 'keydown'];
    const cleanup = () => {
      clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, loadProviders));
    };

    events.forEach((ev) =>
      window.addEventListener(ev, loadProviders, { passive: true, once: true })
    );
    const timer = setTimeout(loadProviders, 3800);

    return cleanup;
  }, []);

  return null;
}
