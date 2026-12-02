'use client';

import { useEffect } from 'react';

declare global {
  interface Window {
    AdProvider?: Array<{ serve: Record<string, unknown> }>;
  }
}

export default function ExoNativeAd() {
  useEffect(() => {
    window.AdProvider = window.AdProvider || [];
    window.AdProvider.push({ serve: {} });
  }, []);

  return (
    <div className="w-full my-6 flex justify-center items-center overflow-x-auto">
      <ins className="eas6a97888e20" data-zoneid="6118696" />
    </div>
  );
}
