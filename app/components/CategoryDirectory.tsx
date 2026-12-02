'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { CategoryEntry } from '../../lib/categoryThumbs';

export default function CategoryDirectory({
  preExisting = [],
  groupedSections = [],
}: {
  preExisting?: Array<CategoryEntry & { thumb: string }>;
  groupedSections?: Array<{
    title: string;
    items: Array<CategoryEntry & { thumb: string }>;
  }>;
}) {
  const [showAll, setShowAll] = useState(false);

  return (
    <div className="my-5">
      {/* Featured / New top categories */}
      {preExisting.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {preExisting.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="group relative aspect-video w-full rounded-xl overflow-hidden bg-[#141414] border border-gray-800 hover:border-[#FF9900] transition block"
            >
              {cat.thumb && (
                <img
                  src={cat.thumb}
                  alt={cat.name}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent flex items-end p-2.5">
                <span className="text-white group-hover:text-[#FF9900] font-black text-xs sm:text-sm leading-tight">
                  {cat.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* View All button right below categories and right above Today's Selection */}
      {groupedSections.length > 0 && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="px-6 py-2.5 rounded-full bg-[#1a1a1a] hover:bg-[#FF9900] text-[#FF9900] hover:text-black border border-[#FF9900]/50 font-black text-xs sm:text-sm transition cursor-pointer"
          >
            {showAll ? 'Hide Extra Categories ▲' : 'View All Categories ▼'}
          </button>
        </div>
      )}

      {/* Expandable grouped sections */}
      {showAll && groupedSections.length > 0 && (
        <div className="mt-6 space-y-8 bg-[#0e0e0e] border border-gray-800/80 rounded-2xl p-4 sm:p-6">
          {groupedSections.map((group) => (
            <div key={group.title}>
              <h2 className="text-base sm:text-xl font-black text-[#FF9900] mb-3">
                {group.title}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
                {group.items.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/category/${cat.slug}`}
                    className="group relative aspect-video w-full rounded-xl overflow-hidden bg-[#141414] border border-gray-800 hover:border-[#FF9900] transition block"
                  >
                    {cat.thumb && (
                      <img
                        src={cat.thumb}
                        alt={cat.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent flex items-end p-2.5">
                      <span className="text-white group-hover:text-[#FF9900] font-black text-xs sm:text-sm leading-tight">
                        {cat.name}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
