'use client';

import { useEffect } from 'react';

export const EXO_VAST_TAG_URL =
  'https://s.magsrv.com/v1/vast.php?idz=6118718';

export const EXO_REELS_VAST_URL =
  'https://s.magsrv.com/v1/vast.php?idz=6118720';

declare global {
  interface Window {
    AdProvider?: Array<{ serve: Record<string, unknown> }>;
  }
}

export default function ExoGlobalAds() {
  useEffect(() => {
    window.AdProvider = window.AdProvider || [];
    window.AdProvider.push({ serve: {} });
    window.AdProvider.push({ serve: {} });
    window.AdProvider.push({ serve: {} });
  }, []);

  return (
    <>
      {/* Video Slider */}
      <ins className="eas6a97888e31" data-zoneid="6118644" />
      {/* Fullpage Interstitial */}
      <ins className="eas6a97888e35" data-zoneid="6118690" />
      {/* Notification / In-Page Push */}
      <ins className="eas6a97888e42" data-zoneid="6118716" />
    </>
  );
}
