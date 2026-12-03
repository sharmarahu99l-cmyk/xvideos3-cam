'use client';

import { useEffect } from 'react';

export default function DeferredAdScripts() {
  useEffect(() => {
    let loaded = false;

    const loadThirdParty = () => {
      if (loaded) return;
      loaded = true;
      cleanup();

      const scripts = [
        'https://a.magsrv.com/ad-provider.js',
        'https://a.pemsrv.com/ad-provider.js',
        'https://c.adsco.re/',
        'https://www.displayvertising.com/wrivescript.min.css',
      ];

      scripts.forEach((src) => {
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
      events.forEach((ev) => window.removeEventListener(ev, loadThirdParty));
    };

    events.forEach((ev) =>
      window.addEventListener(ev, loadThirdParty, { passive: true, once: true })
    );
    const timer = setTimeout(loadThirdParty, 4500);

    return cleanup;
  }, []);

  return null;
}
