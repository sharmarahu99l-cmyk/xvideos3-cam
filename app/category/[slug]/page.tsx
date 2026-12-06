import { buildCategorySeoPackage } from "../../lib/categorySeo";
import ExoNativeAd from '../../components/ExoNativeAd';
import AdaptiveNarrowSearch from '../../components/AdaptiveNarrowSearch';
import SiteFooter from '../../components/SiteFooter';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import VideoCard from '../../VideoCard';
import { searchUnifiedVideos } from '../../../lib/keywordFeed';
import {
  HOMEPAGE_CATEGORIES,
  NARROW_SEARCH_TERMS,
  formatCategorySeo,
  fromCategorySlug,
  toCategorySlug,
} from '../../lib/seoData';

export const revalidate = 3600;

const BLOCKED_CATEGORY_SLUGS = new Set([
  'of', 'under', 'full', 'video', 'videos', 'archive', 'the', 'and', 'for',
  'with', 'in', 'on', 'to', 'a', 'an', 'by', 'at', 'or', 'is', 'it', 'page',
]);

function isInvalidCategoryRequest(slug: string, page: number): boolean {
  const s = (slug || '').toLowerCase().trim();
  return s.length < 2 || BLOCKED_CATEGORY_SLUGS.has(s) || page > 15 || !/^[a-z0-9-]+$/.test(s);
}


export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const sp = searchParams ? await searchParams : {};
  const pageNum = Math.max(1, Number(sp?.page || "1") || 1);
  let sampleVideos: Array<{ title?: string; keywords?: string; length_min?: string }> = [];
  try {
    const q = decodeURIComponent(slug).replace(/[-_]+/g, " ").trim();
    const res = await fetch(
      `https://www.eporner.com/api/v2/video/search/?query=${encodeURIComponent(q)}&per_page=24&page=${pageNum}&thumbsize=big&order=top-weekly&format=json`,
      { next: { revalidate: 3600 } }
    );
    if (res.ok) {
      const data = await res.json();
      sampleVideos = Array.isArray(data?.videos) ? data.videos : [];
    }
  } catch {}
  const seo = buildCategorySeoPackage(slug, pageNum, sampleVideos);
  const canonicalUrl = `https://indiansexvideo.tv/category/${encodeURIComponent(slug)}`;
  return {
    title: seo.seoTitle,
    description: seo.metaDescription,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: seo.seoTitle,
      description: seo.metaDescription,
      url: canonicalUrl,
      siteName: "IndianSexVideo.tv",
      type: "website",
    },
    robots: seo.shouldIndex ? { index: true, follow: true } : { index: false, follow: true },
  };
}


export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number(sp?.page) || 1);
  const label = fromCategorySlug(slug);
  const seo = formatCategorySeo(label);
  const queryTerm =
    label === '18+' ? 'indian 18' : label.replace(/\s*18\+/g, '').trim() || 'indian';

  if (isInvalidCategoryRequest(slug, page)) notFound();
  if (isInvalidCategoryRequest(slug, page)) notFound();
  if (isInvalidCategoryRequest(slug, page)) notFound();
  const videos = await searchUnifiedVideos(queryTerm, page, 30, '');
  if (!videos || videos.length === 0) notFound();
  if (!videos || videos.length === 0) notFound();
  if (!videos || videos.length === 0) notFound();

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'IndianSexVideo.tv',
        item: 'https://indiansexvideo.tv/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: seo.titleHeading,
        item: `https://indiansexvideo.tv/category/${slug}`,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#ddd]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <header className="bg-[#111] px-4 py-3 border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <Link prefetch={false} href="/" className="text-2xl sm:text-3xl font-black tracking-tighter shrink-0">
            <span className="text-[#FF9900]">INDIANSEXVIDEO</span><span className="text-white">.TV</span></Link>
          <div className="flex items-center gap-2">
            <Link prefetch={false}
              href="/reels"
              className="bg-[#FF9900] hover:bg-[#ffaa33] text-black font-black text-xs px-3.5 py-2 rounded-full transition"
            >
              ▶ REELS
            </Link>
            <Link prefetch={false}
              href="/"
              className="bg-[#222] hover:bg-[#FF9900] hover:text-black text-white font-bold text-xs px-3.5 py-2 rounded-full transition"
            >
              ← Home
            </Link>
          </div>
        </div>
      </header>
        <ExoNativeAd position="top" />

      <main className="max-w-7xl mx-auto px-4 py-6">
        <nav aria-label="Breadcrumb" className="text-xs text-gray-400 mb-3 flex items-center gap-2">
          <Link prefetch={false} href="/" className="hover:text-[#FF9900] transition">
            IndianSexVideo.tv
          </Link>
          <span>/</span>
          <span className="text-[#FF9900] font-semibold">{seo.titleHeading}</span>
        </nav>

        <div className="bg-[#111] border border-gray-800 rounded-2xl p-5 mb-6">
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {seo.titleHeading}{page > 1 ? ` - Page ${page}` : ''}
          </h1>
          {(() => {
            const seoPkg = buildCategorySeoPackage(slug, page, videos || []);
            return (
              <div className="mt-2.5 space-y-3">
                <p className="max-w-4xl text-xs sm:text-sm text-gray-300 leading-relaxed">{seoPkg.introParagraph}</p>
                <p className="max-w-4xl text-xs text-gray-400 leading-relaxed">{seoPkg.secondaryParagraph}</p>
                {seoPkg.relatedSlugs.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-[11px] uppercase tracking-wider text-gray-500 font-bold">Related:</span>
                    {seoPkg.relatedSlugs.map((relSlug) => (
                      <a
                        key={relSlug}
                        href={`/category/${relSlug}`}
                        className="text-xs bg-[#141414] hover:bg-[#FF9900] hover:text-black text-gray-300 px-3 py-1 rounded-full border border-gray-800 transition capitalize"
                      >
                        {relSlug.replace(/-/g, " ")}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
      <ExoNativeAd position="infeed" />
          <p className="mt-1.5 text-sm text-gray-300">
            {seo.metaDescription}
          </p>
        </div>
<div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
          {videos.map((video) => (
            <Link prefetch={false} key={video.id} href={`/watch/${video.id}`} data-video-title={video.title || ''} data-video-keywords={video.keywords || ''} className="block">
              <VideoCard video={video as never} />
            </Link>
          ))}
        </div>

        <div className="mt-10 flex justify-center items-center gap-3">
          {page > 1 && (
            <Link prefetch={true}
              href={page === 2 ? `/category/${slug}` : `/category/${slug}?page=${page - 1}`}
              className="active:scale-95 px-6 py-3 bg-[#222] hover:bg-[#FF9900] hover:text-black rounded-full font-bold transition"
            >
              ← Prev
            </Link>
          )}
          <span className="px-4 py-2 bg-[#161616] rounded-full text-sm font-bold text-[#FF9900]">
            Page {page}
          </span>
          <Link prefetch={true}
            href={`/category/${slug}?page=${page + 1}`}
            className="active:scale-95 px-6 py-3 bg-[#222] hover:bg-[#FF9900] hover:text-black rounded-full font-bold transition"
          >
            Next →
          </Link>
        </div>
        <ExoNativeAd position="mid" />
      <AdaptiveNarrowSearch defaultTerms={NARROW_SEARCH_TERMS} page={page} contextSeed={slug} />
        <SiteFooter />
      </main>
    </div>
  );
}
