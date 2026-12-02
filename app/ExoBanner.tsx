'use client';

import { useEffect } from 'react';

declare global {
  interface Window {
    AdProvider?: Array<{ serve: Record<string, unknown> }>;
  }
}

export default function ExoBanner() {
  useEffect(() => {
    window.AdProvider = window.AdProvider || [];
    window.AdProvider.push({ serve: {} });
  }, []);

  return (
    <div className="w-full flex justify-center my-4 overflow-hidden">
      <ins className="eas6a97888e31" data-zoneid="6118644" />
    </div>
  );
}