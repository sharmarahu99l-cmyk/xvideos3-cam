'use client';

import { useEffect } from 'react';

export const EXO_VAST_TAG_URL =
  'https://s.magsrv.com/v1/vast.php?idz=6118682';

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
  }, []);

  return (
    <>
      <ins className="eas6a97888e31" data-zoneid="6118644" />
      <ins className="eas6a97888e35" data-zoneid="6118690" />
    </>
  );
}
