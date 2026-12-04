import type { Metadata } from 'next';
import Link from 'next/link';
import AdaptiveNarrowSearch from '../components/AdaptiveNarrowSearch';
import SiteFooter from '../components/SiteFooter';
import { NARROW_SEARCH_TERMS } from '../lib/seoData';

export const revalidate = 3600;

const BLOGGER_FEED_URL =
  'https://hubtubeinc.blogspot.com/feeds/posts/default?alt=json&max-results=25';

export const metadata: Metadata = {
  title: 'HubTube Inc Blog (hubtubeinc.blogspot.com) | HubTube',
  description:
    'View posts and featured collections from HubTube Inc (hubtubeinc.blogspot.com / Live Story) directly on HubTube (indiansexvideo.tv).',
  keywords: [
    'hubtubeinc',
    'hubtubeinc.blogspot.com',
    'HubTube Inc',
    'HubTube Live Story',
    'HubTube blog',
  ],
  alternates: {
    canonical: 'https://indiansexvideo.tv/hubtubeinc',
  },
  robots: {
    index: true,
    follow: true,
  },
};

interface BloggerTextField {
  $t?: string;
}

interface BloggerLink {
  rel?: string;
  href?: string;
}

interface BloggerEntry {
  id?: BloggerTextField;
  title?: BloggerTextField;
  published?: BloggerTextField;
  updated?: BloggerTextField;
  content?: BloggerTextField;
  link?: BloggerLink[];
}

interface BloggerFeedResponse {
  feed?: {
    entry?: BloggerEntry[];
  };
}

interface CleanPost {
  id: string;
  title: string;
  published: string;
  originalUrl: string;
  html: string;
}

const FALLBACK_POSTS: CleanPost[] = [
  {
    id: 'post-4331138396047643800',
    title: 'HubTube Inc — Featured Video Collection',
    published: '2026-02-01',
    originalUrl: 'https://hubtubeinc.blogspot.com/2026/02/free-porn-videos-and-exclusive-xxx.html',
    html: `
      <div class="space-y-8 text-center">
        <div>
          <h3 class="text-xl font-bold text-white mb-3">Slut Wife. No Limits</h3>
          <a href="https://www.effectivegatecpm.com/jav6897nv?key=af9e09a9039109fc3d3d8ccc5f9319af" target="_blank" rel="noopener noreferrer nofollow">
            <img src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhXh_WJ-mQ2Ye4OLHOoQr7gFKXZDj_vxkDhNZ5ADbEa43yiJHqxire0_hBrcGmO5OZe8NrF7i9lT4n1urlTipTAquHUTSSWG07jdoOuhJC0YCHvmR1HJX0vo5tDi1_svV9JM0dceHbitu1ay41LuUCcrG6j75DMOo7JtY_us4_Ll9GXU84UZhsT87v1wY9x/w640-h394/1.PNG" alt="Slut Wife. No Limits" width="640" height="394" />
          </a>
        </div>
        <div>
          <h3 class="text-xl font-bold text-white mb-3">My friend's stepmother part 2 - DVD</h3>
          <a href="https://www.effectivegatecpm.com/bfrjfm8rif?key=03776195e9980b99e448ed2f363c8867" target="_blank" rel="noopener noreferrer nofollow">
            <img src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjvEDPF11uRAXpUPCwnNPI4XyLwjBUpurKmOnpZ1Z23G7vCEp-ZySWKoNu5K-onBTjkjc022EBhfa3avquO_ADTTsHpFhnG9zU6m8jm5xKEXtJS0TGfU_ecyDGPyb-4IIqoGTt3GEcxY1W0iM6ZidMoP7aDq9PObVE2iq2hgxWBHN5DKvA64Yo3WpPGlLAU/w640-h392/2.PNG" alt="My friend's stepmother part 2 - DVD" width="640" height="392" />
          </a>
        </div>
        <div>
          <h3 class="text-xl font-bold text-white mb-3">MOMS GONE WILD Vol.3</h3>
          <a href="https://www.effectivegatecpm.com/eazfji3tk6?key=10bb42a280918e7bb2c36c47f4a396b1" target="_blank" rel="noopener noreferrer nofollow">
            <img src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjl6mbI1fmn4KS75wF7JXr0OIdHbPeHS7i30_UwNJKqAQmBB6VByRfB54UOVAoxFRZbnhn056NQmcIB4PzivAGmVlBO81KRPz_tYwISe4zcAsmLDfburcLWE81HjHpYUC-urFvw5qPFJi1VU36VUBn7n73jvvDWdfo9y1kqrmcf5L5bEqKebomBF7NBF1Hm/w640-h392/3.PNG" alt="MOMS GONE WILD Vol.3" width="640" height="392" />
          </a>
        </div>
        <div>
          <h3 class="text-xl font-bold text-white mb-3">FULL VIDEO - Stay At Home Stepmom LOVES Dominating her Horny Stepson - Kaci Kennedy</h3>
          <a href="https://www.effectivegatecpm.com/eazfji3tk6?key=10bb42a280918e7bb2c36c47f4a396b1" target="_blank" rel="noopener noreferrer nofollow">
            <img src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgmcVUpsRnHaif-2Q3_k88-l-d46AlwQGMmVKEmCg2fvV87MmIFHe39P2_eGWVgzxA67iuhzO5rEDcclPYwlUVLKdQjcYZwvpCxDfKoMRYqH6EOswMCe8Hdo9M8USxpZ8gIYV6PwMrCPI6KaESZ2zkSsSTtErXbZT0NdCBOo0AieTCekZmKx8eYhveO_nMd/w640-h398/4.PNG" alt="Stay At Home Stepmom - Kaci Kennedy" width="640" height="398" />
          </a>
        </div>
      </div>
    `,
  },
];

function cleanBloggerHtml(rawHtml: string): string {
  return rawHtml
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/background-color:\s*whitesmoke;?/gi, 'background-color: transparent;')
    .replace(/background:\s*rgb\(245,\s*245,\s*245\);?/gi, 'background: transparent;')
    .replace(/color:\s*#303030;?/gi, 'color: #f3f4f6;')
    .replace(/font-size:\s*0px;?/gi, 'display: none;')
    .replace(/<a\b([^>]*?)>/gi, (match, attrs: string) => {
      if (/rel=/i.test(attrs)) return match;
      return `<a${attrs} rel="noopener noreferrer nofollow">`;
    });
}

function cleanPostTitle(rawTitle: string): string {
  const trimmed = rawTitle.trim();
  if (!trimmed || /xhamster/i.test(trimmed)) {
    return 'HubTube Inc — Featured Video Collection';
  }
  return trimmed;
}

async function fetchBloggerPosts(): Promise<CleanPost[]> {
  try {
    const res = await fetch(BLOGGER_FEED_URL, {
      next: { revalidate: 3600 },
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return FALLBACK_POSTS;

    const data = (await res.json()) as BloggerFeedResponse;
    const entries = data?.feed?.entry;
    if (!Array.isArray(entries) || entries.length === 0) return FALLBACK_POSTS;

    return entries.map((entry, idx) => {
      const altLink = entry.link?.find((l) => l.rel === 'alternate')?.href || 'https://hubtubeinc.blogspot.com/';
      const publishedRaw = entry.published?.$t || entry.updated?.$t || '';
      return {
        id: entry.id?.$t || `blogger-post-${idx}`,
        title: cleanPostTitle(entry.title?.$t || ''),
        published: publishedRaw ? publishedRaw.slice(0, 10) : '',
        originalUrl: altLink,
        html: cleanBloggerHtml(entry.content?.$t || ''),
      };
    });
  } catch {
    return FALLBACK_POSTS;
  }
}

export default async function HubTubeIncPage() {
  const posts = await fetchBloggerPosts();

  return (
    <div className="min-h-screen bg-black text-[#e5e5e5]">
      <main className="max-w-[1100px] mx-auto px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-800">
          <Link
            prefetch={false}
            href="/"
            className="text-sm font-bold text-[#FF9900] hover:underline"
          >
            ← Back to HubTube Home
          </Link>
          <a
            href="https://hubtubeinc.blogspot.com/"
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="text-xs text-gray-400 hover:text-[#FF9900] transition"
          >
            Original Blogger: hubtubeinc.blogspot.com ↗
          </a>
        </div>

        <header className="mt-6 mb-8">
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            HubTube Inc <span className="text-[#FF9900]">Blog Archive</span>
          </h1>
          <p className="text-sm text-gray-400 mt-2">
            Official HubTube mirror for <strong className="text-gray-200">hubtubeinc.blogspot.com</strong> (Live Story). Browse featured collections here or explore full HD Indian &amp; Desi videos on HubTube.
          </p>
        </header>

        <div className="space-y-8">
          {posts.map((post) => (
            <article
              key={post.id}
              className="bg-[#111] border border-gray-800 rounded-2xl p-5 sm:p-6 overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-gray-800">
                <h2 className="text-lg sm:text-xl font-bold text-[#FF9900]">
                  {post.title}
                </h2>
                {post.published && (
                  <time className="text-xs text-gray-400">{post.published}</time>
                )}
              </div>

              <div
                className="blogger-content space-y-4 text-gray-200 [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-xl [&_img]:mx-auto [&_img]:my-3 [&_a]:inline-block [&_a]:text-[#FF9900] [&_h1]:text-xl [&_h1]:font-bold [&_h1]:text-white [&_h1]:my-3"
                dangerouslySetInnerHTML={{ __html: post.html }}
              />
            </article>
          ))}
        </div>

        <AdaptiveNarrowSearch
          defaultTerms={NARROW_SEARCH_TERMS}
          page={1}
          contextSeed="hubtubeinc"
        />
        <SiteFooter />
      </main>
    </div>
  );
}
