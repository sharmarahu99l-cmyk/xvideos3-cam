import ExoNativeAd from './components/ExoNativeAd';
import AdaptiveNarrowSearch from './components/AdaptiveNarrowSearch';
import SiteFooter from './components/SiteFooter';
import SmartThumbnail from './components/SmartThumbnail';
import CategoryDirectory from './components/CategoryDirectory';
import { buildHomepageCatalog } from '../lib/categoryThumbs';
import type { Metadata } from 'next';
import Link from 'next/link';
import VideoCard from './VideoCard';
import { searchUnifiedVideos } from '../lib/keywordFeed';
import { searchSmartIndianVideos, type FeedVideo } from '../lib/smartFeed';
import {
  ALL_CATEGORIES,
  NARROW_SEARCH_TERMS,
  toCategorySlug,
} from './lib/seoData';

export const revalidate = 3600;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const activeQuery = (params?.q || '').trim();
  const page = Math.max(1, Number(params?.page) || 1);
  const isPaginatedOrSearch = Boolean(activeQuery) || page > 1;

  return {
    title: activeQuery
      ? `Search "${activeQuery}"`
      : page > 1
        ? `Indian & Desi HD Videos (Page ${page})`
        : 'IndianSexVideo.tv — Indian & Desi HD Sex Videos & Viral Desi MMS',
    description:
      'Watch curated HD Indian and Desi sex videos, Indian amateur, Desi MMS, Telugu, and couple scenes streaming free on IndianSexVideo.tv.',
    alternates: {
      canonical: '/',
    },
    robots: isPaginatedOrSearch
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title: 'IndianSexVideo.tv — Indian & Desi HD Sex Videos & Viral Desi MMS',
      description:
        'Watch curated HD Indian and Desi sex videos, Indian amateur, Desi MMS, Telugu, and couple scenes streaming free on IndianSexVideo.tv.',
      siteName: 'IndianSexVideo.tv',
      type: 'website',
      url: 'https://indiansexvideo.tv/',
    },
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { groupedSections } = await buildHomepageCatalog();
  const params = await searchParams;
  const activeQuery = (params?.q || '').trim();
  const page = Math.max(1, Number(params?.page) || 1);

  const [todaysVideos, ...categorySamples] = await Promise.all([
    searchSmartIndianVideos(activeQuery || 'indian desi', page, 30),
    ...ALL_CATEGORIES.map((cat) =>
      searchUnifiedVideos(
        cat === '18+' ? 'indian 18' : cat.replace(/\s*18\+/g, ''),
        1,
        8,
        ''
      )
    ),
  ]);

  const usedThumbUrls = new Set<string>();
  const usedThumbVideoIds = new Set<string>();

  const categoryCards = ALL_CATEGORIES.map((name, idx) => {
    const candidates = (categorySamples[idx] || []) as FeedVideo[];
    let chosenThumb = '';

    for (const vid of candidates) {
      const candidateSrc =
        vid?.default_thumb?.src || vid?.thumbs?.[0]?.src || '';
      if (
        candidateSrc &&
        !usedThumbUrls.has(candidateSrc) &&
        !usedThumbVideoIds.has(vid.id)
      ) {
        chosenThumb = candidateSrc;
        usedThumbUrls.add(candidateSrc);
        usedThumbVideoIds.add(vid.id);
        break;
      }
    }

    return {
      name,
      slug: toCategorySlug(name),
      thumb: chosenThumb,
    };
  });

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#ddd]">
      <header className="bg-[#111] px-4 py-3 border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <Link prefetch={false} href="/" className="text-2xl sm:text-3xl font-black tracking-tighter shrink-0">
            <span className="text-[#FF9900]">H</span>
            <span className="text-white">UB</span>
            <span className="text-[#FF9900]">T</span>
            <span className="text-white">UBE</span>
          </Link>

          <form action="/" method="GET" className="flex-1 max-w-xl flex items-center gap-2">
            <input
              type="text"
              name="q"
              defaultValue={activeQuery}
              placeholder="Search Indian, Desi MMS, Bhabhi, Telugu..."
              className="w-full bg-[#1a1a1a] text-white text-sm px-4 py-2 rounded-full border border-gray-700 focus:border-[#FF9900] focus:outline-none"
            />
            <button
              type="submit"
              className="bg-[#FF9900] hover:bg-[#ffaa33] text-black font-black text-xs sm:text-sm px-4 py-2 rounded-full shrink-0 transition"
            >
              Search
            </button>
          </form>

          <nav className="flex items-center gap-2">
            <Link
              prefetch={false}
              href="/viral-desi-mms"
              className="bg-[#1e1e1e] hover:bg-[#FF9900] hover:text-black text-[#FF9900] border border-[#FF9900]/40 font-black text-xs px-3 py-2 rounded-full transition"
            >
              🔥 Viral Desi MMS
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
        <ExoNativeAd position="top" />

      <main className="max-w-7xl mx-auto px-4 py-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({"@context":"https://schema.org","@type":"WebSite","name":"HubTube","url":"https://indiansexvideo.tv/","description":"Adult video streaming website offering HD Indian and Desi adult categories for viewers 18+."})}} />
        <p>Stream HD Indian and Desi adult videos across curated categories on HubTube, an 18+ adult video streaming platform.</p>
{/* 1. Top Visual Category Grid (2 columns mobile, edge-to-edge SmartThumbnail zoom + hover) */}
        {!activeQuery && page === 1 && (
          <section aria-label="Indian & Desi Video Categories" className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h1 className="text-lg sm:text-xl font-black text-white">
                Indian &amp; Desi Sex Video Categories
              </h1>
              <Link prefetch={false} href="/categories" className="text-xs font-bold text-[#FF9900] hover:underline">
                View All →
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {categoryCards.map((cat, idx) => (
                <Link
                  prefetch={false}
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  className="group relative aspect-video rounded-xl overflow-hidden bg-[#161616] border border-gray-800 hover:border-[#FF9900] transition block"
                >
                  {cat.thumb && (
                    <SmartThumbnail
                      src={cat.thumb}
                      alt={`${cat.name} Videos - IndianSexVideo.tv`}
                      priority={idx < 4}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none" />
                  <span className="absolute bottom-2 left-2.5 right-2.5 text-xs sm:text-sm font-black text-white group-hover:text-[#FF9900] truncate pointer-events-none">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 2. Category Navigation Tabs & "View All Categories ▼" Directly Above Today's Selection */}
        {!activeQuery && page === 1 && (
        <section aria-label="Browse Categories" className="mt-6 bg-[#111] border border-gray-800 rounded-2xl p-4">
          <div className="flex flex-wrap gap-2">
            {ALL_CATEGORIES.map((cat) => (
              <Link
                prefetch={false}
                key={cat}
                href={`/category/${toCategorySlug(cat)}`}
                className="text-xs sm:text-sm bg-[#1a1a1a] hover:bg-[#FF9900] hover:text-black text-gray-200 font-semibold px-3.5 py-1.5 rounded-full border border-gray-800 transition"
              >
                {cat}
              </Link>
            ))}
          </div>
          <CategoryDirectory preExisting={[]} groupedSections={groupedSections} />
        </section>
        )}

        {/* 3. Today's Selection / Smart Search Feed */}
        <section aria-label="Today's Selection" className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg sm:text-2xl font-black text-[#FF9900]">
              {activeQuery ? `Search Results: "${activeQuery}"` : "Today's Selection"}
            </h2>
            {activeQuery && (
              <Link prefetch={false} href="/" className="text-xs text-gray-400 hover:text-white underline">
                Reset Filter
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {todaysVideos.map((video) => (
              <Link prefetch={false} key={video.id} href={`/watch/${video.id}`} data-video-title={video.title || ''} data-video-keywords={video.keywords || ''} className="block">
                <VideoCard video={video as never} />
              </Link>
            ))}
          </div>

          <div className="mt-8 flex justify-center items-center gap-3">
            {page > 1 && (
              <Link
                prefetch={true}
                href={`/?${activeQuery ? `q=${encodeURIComponent(activeQuery)}&` : ''}page=${page - 1}`}
                className="active:scale-95 px-6 py-2.5 bg-[#222] hover:bg-[#FF9900] hover:text-black rounded-full font-bold text-sm transition"
              >
                ← Prev
              </Link>
            )}
            <span className="px-4 py-2 bg-[#161616] rounded-full text-xs font-bold text-[#FF9900]">
              Page {page}
            </span>
            <Link
              prefetch={true}
              href={`/?${activeQuery ? `q=${encodeURIComponent(activeQuery)}&` : ''}page=${page + 1}`}
              className="active:scale-95 px-6 py-2.5 bg-[#222] hover:bg-[#FF9900] hover:text-black rounded-full font-bold text-sm transition"
            >
              Next →
            </Link>
          </div>
        </section>

        <AdaptiveNarrowSearch defaultTerms={NARROW_SEARCH_TERMS} page={page} activeQuery={activeQuery} contextSeed="home" />

        <SiteFooter />
      </main>
    </div>
  );
}
