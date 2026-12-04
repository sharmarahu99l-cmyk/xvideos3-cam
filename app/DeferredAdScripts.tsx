'use client';

import { useEffect } from 'react';

export default function DeferredAdScripts() {
  useEffect(() => {
    let loaded = false;

    const loadThirdParty = () => {
      if (loaded) return;
      loaded = true;
      cleanup();

      // 1. Load ExoClick / MagSrv / PemSrv providers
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

      // 2. Defer PopAds/displayvertising script until user interacts (prevents 6.4s TBT on load)
      try {
        const n = window as unknown as Record<string, unknown>;
        const j = 'ff120bbc93d6b92dc8518f32f3862337';
        if (!n[j]) {
          const k = [
            ['siteId', 198 + 816 + 420 + 457 * 615 + 5046417],
            ['minBid', 0],
            ['popundersPerIP', '0'],
            ['delayBetween', 0],
            ['clicksBefore', 0],
            ['clicksBetween', 4],
            ['default', false],
            ['defaultPerDay', 0],
            ['topmostLayer', 'auto'],
          ];
          const b = [
            'd3d3LmRpc3BsYXl2ZXJ0aXNpbmcuY29tL3dyaXZlc2NyaXB0Lm1pbi5jc3M=',
            'ZDNtem9rdHk5NTFjNXcuY2xvdWRmcm9udC5uZXQvY04vdG51bWVyYWwubWluLmpz',
          ];
          try {
            Object.freeze((n[j] = k));
          } catch {}
          let u = -1;
          let q: ReturnType<typeof setTimeout>;
          const s = () => {
            clearTimeout(q);
            u++;
            if (b[u] && !(1822158069000 < Date.now() && 1 < u)) {
              const m = document.createElement('script');
              m.type = 'text/javascript';
              m.async = true;
              m.src = 'https://' + atob(b[u]);
              m.crossOrigin = 'anonymous';
              m.onerror = s;
              m.onload = () => {
                clearTimeout(q);
                if (!n[j.slice(0, 16) + j.slice(0, 16)]) s();
              };
              q = setTimeout(s, 5000);
              document.body.appendChild(m);
            }
          };
          s();
        }
      } catch {}
    };

    const events = ['scroll', 'touchstart', 'mousemove', 'click', 'keydown'];
    const cleanup = () => {
      clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, loadThirdParty));
    };

    events.forEach((ev) =>
      window.addEventListener(ev, loadThirdParty, { passive: true, once: true })
    );
    const timer = setTimeout(loadThirdParty, 5000);

    return cleanup;
  }, []);

  return null;
}
