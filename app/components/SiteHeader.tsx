'use client';

import { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import IntelligentSearchBar from './IntelligentSearchBar';

export default function SiteHeader({
  initialQuery = '',
}: {
  initialQuery?: string;
}) {
  const pathname = usePathname();
  if (pathname?.startsWith('/reels')) return null;

  return (
    <header className="bg-[#111] px-4 py-3 border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <Link
          prefetch={false}
          href="/"
          className="text-2xl sm:text-3xl font-black tracking-tighter shrink-0"
        >
          <span className="text-[#FF9900]">INDIANSEXVIDEO</span>
          <span className="text-white">.TV</span>
        </Link>

        <Suspense
          fallback={
            <div className="flex-1 min-w-[220px] max-w-xl h-9 bg-[#1a1a1a] rounded-full border border-gray-700" />
          }
        >
          <IntelligentSearchBar initialQuery={initialQuery} />
        </Suspense>

        <nav className="flex items-center gap-2 shrink-0">
          <Link
            prefetch={false}
            href="/viral-desi-mms"
            className="bg-[#1e1e1e] hover:bg-[#FF9900] hover:text-black text-[#FF9900] border border-[#FF9900]/40 font-black text-xs px-3 py-2 rounded-full transition"
          >
            🔥 Viral Desi MMS
          </Link>
          <Link
            prefetch={false}
            href="/categories"
            className="hidden md:inline-flex bg-[#1e1e1e] hover:bg-[#FF9900] hover:text-black text-gray-200 border border-gray-700 font-bold text-xs px-3 py-2 rounded-full transition"
          >
            Categories
          </Link>
          <Link
            prefetch={false}
            href="/reels"
            className="bg-[#FF9900] hover:bg-[#ffaa33] text-black font-black text-xs px-3 py-2 rounded-full transition"
          >
            ▶ REELS
          </Link>
        </nav>
      </div>
    </header>
  );
}
