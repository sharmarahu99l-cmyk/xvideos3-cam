'use client';

import { useEffect } from 'react';

declare global {
  interface Window {
    AdProvider?: Array<{ serve: Record<string, unknown> }>;
  }
}

interface JuicyBannerProps {
  adzone?: number;
  width?: number;
  height?: number;
}

export default function JuicyBanner(_props: JuicyBannerProps) {
  useEffect(() => {
    window.AdProvider = window.AdProvider || [];
    window.AdProvider.push({ serve: {} });
  }, []);

  return (
    <div className="w-full flex justify-center items-center my-4 overflow-x-auto">
      <ins className="eas6a97888e2" data-zoneid="6118686" />
    </div>
  );
}
