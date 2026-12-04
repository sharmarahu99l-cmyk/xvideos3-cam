'use client';

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    AdProvider?: Array<{ serve: Record<string, unknown> }>;
  }
}

export default function ExoHeaderNativeAd() {
  const pushedRef = useRef(false);

  useEffect(() => {
    if (pushedRef.current) return;
    pushedRef.current = true;

    const scriptSrc = 'https://a.magsrv.com/ad-provider.js';
    if (!document.querySelector('script[src*="magsrv.com/ad-provider.js"]')) {
      const s = document.createElement('script');
      s.async = true;
      s.type = 'application/javascript';
      s.src = scriptSrc;
      document.head.appendChild(s);
    }

    window.AdProvider = window.AdProvider || [];
    window.AdProvider.push({ serve: {} });
  }, []);

  return (
    <div className="w-full max-w-[1360px] mx-auto px-2 sm:px-4 pt-4 pb-8">
      <ins className="eas6a97888e20" data-zoneid="6118696" />
    </div>
  );
}
