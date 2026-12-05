'use client';

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    AdProvider?: Array<{ serve: Record<string, unknown> }>;
  }
}

export type ExoSlotPosition = 'top' | 'infeed' | 'mid' | 'bottom';

export default function ExoNativeAd({
  position = 'top',
}: {
  position?: ExoSlotPosition;
}) {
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

  const spacingMap: Record<ExoSlotPosition, string> = {
    top: 'mt-3 mb-3 px-2 sm:px-4',
    infeed: 'my-4 px-2 sm:px-4',
    mid: 'mt-6 mb-4 px-2 sm:px-4',
    bottom: 'mt-8 mb-2 px-2 sm:px-4',
  };

  return (
    <div
      id={`exo-slot-${position}`}
      data-exo-slot={position}
      className={`exo-centered-slot block w-full max-w-[1360px] mx-auto text-center ${spacingMap[position]}`}
    >
      <ins
        className="eas6a97888e20"
        data-zoneid="6118696"
        style={{
          display: 'block',
          width: '100%',
          maxWidth: '100%',
          margin: '0 auto',
          textAlign: 'center',
        }}
      />
    </div>
  );
}
