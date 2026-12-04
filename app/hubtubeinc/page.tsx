import type { Metadata } from 'next';
import Link from 'next/link';
import AdaptiveNarrowSearch from '../components/AdaptiveNarrowSearch';
import SiteFooter from '../components/SiteFooter';
import { NARROW_SEARCH_TERMS } from '../lib/seoData';

export const revalidate = 3600;

const PAGE_URL = 'https://indiansexvideo.tv/hubtubeinc';
const BLOGGER_URL = 'https://hubtubeinc.blogspot.com/';
const BLOGGER_FEED_URL =
  'https://hubtubeinc.blogspot.com/feeds/posts/default?alt=json&max-results=25';
const DEFAULT_OG_IMAGE =
  'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhXh_WJ-mQ2Ye4OLHOoQr7gFKXZDj_vxkDhNZ5ADbEa43yiJHqxire0_hBrcGmO5OZe8NrF7i9lT4n1urlTipTAquHUTSSWG07jdoOuhJC0YCHvmR1HJX0vo5tDi1_svV9JM0dceHbitu1ay41LuUCcrG6j75DMOo7JtY_us4_Ll9GXU84UZhsT87v1wY9x/w640-h394/1.PNG';

interface BloggerTextField {
  $t?: string;
}

interface BloggerLink {
  rel?: string;
  href?: string;
}

interface BloggerCategory {
  term?: string;
}

interface BloggerEntry {
  id?: BloggerTextField;
  title?: BloggerTextField;
  published?: BloggerTextField;
  updated?: BloggerTextField;
  content?: BloggerTextField;
  link?: BloggerLink[];
  category?: BloggerCategory[];
  'media$thumbnail'?: { url?: string };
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
  updated: string;
  originalUrl: string;
  thumbnail: string;
  labels: string[];
  sectionTitles: string[];
  html: string;
}

const DEFAULT_FEATURED_TITLES = [
  'Slut Wife. No Limits',
  "My friend's stepmother part 2 - DVD",
  'MOMS GONE WILD Vol.3',
  'FULL VIDEO - Stay At Home Stepmom LOVES Dominating her Horny Stepson - Kaci Kennedy',
];

const FALLBACK_POSTS: CleanPost[] = [
  {
    id: 'post-4331138396047643800',
    title: 'HubTube Inc — Featured Video Collection',
    published: '2026-02-01',
    updated: '2026-02-01',
    originalUrl:
      'https://hubtubeinc.blogspot.com/2026/02/free-porn-videos-and-exclusive-xxx.html',
    thumbnail: DEFAULT_OG_IMAGE,
    labels: ['HubTube', 'HubTube Inc', 'Live Story', 'Featured Videos'],
    sectionTitles: DEFAULT_FEATURED_TITLES,
    html: `
      <div class="space-y-8 text-center">
        <div>
          <h3 class="text-xl font-bold text-white mb-3">Slut Wife. No Limits</h3>
          <a href="https://www.effectivegatecpm.com/jav6897nv?key=af9e09a9039109fc3d3d8ccc5f9319af" target="_blank" rel="noopener noreferrer nofollow">
            <img src="${DEFAULT_OG_IMAGE}" alt="Slut Wife. No Limits" width="640" height="394" />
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

function stripTags(input: string): string {
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractSectionTitles(rawHtml: string): string[] {
  const found = new Set<string>();
  const headingMatches = rawHtml.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi);
  for (const m of headingMatches) {
    const text = stripTags(m[1] || '');
    if (text.length >= 4 && !/xhamster/i.test(text)) found.add(text);
  }
  const boldSpanMatches = rawHtml.matchAll(
    /<span[^>]*font-weight:\s*(?:700|bold)[^>]*>([\s\S]*?)<\/span>/gi
  );
  for (const m of boldSpanMatches) {
    const text = stripTags(m[1] || '');
    if (text.length >= 4 && !/xhamster/i.test(text)) found.add(text);
  }
  return found.size > 0 ? Array.from(found) : DEFAULT_FEATURED_TITLES;
}

function cleanBloggerHtml(rawHtml: string): string {
  return rawHtml
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(
      /<h1\b[^>]*>([\s\S]*?)<\/h1>/gi,
      '<h3 class="text-xl font-bold text-white my-3">$1</h3>'
    )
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
      const altLink =
        entry.link?.find((l) => l.rel === 'alternate')?.href || BLOGGER_URL;
      const publishedRaw = entry.published?.$t || entry.updated?.$t || '';
      const updatedRaw = entry.updated?.$t || publishedRaw;
      const rawHtml = entry.content?.$t || '';
      const firstImgMatch = rawHtml.match(/<img[^>]+src=["']([^"']+)["']/i);
      const rawThumb =
        firstImgMatch?.[1] || entry['media$thumbnail']?.url || DEFAULT_OG_IMAGE;
      const labels = (entry.category || [])
        .map((c) => c.term?.trim() || '')
        .filter(Boolean);

      return {
        id: entry.id?.$t || `blogger-post-${idx}`,
        title: cleanPostTitle(entry.title?.$t || ''),
        published: publishedRaw ? publishedRaw.slice(0, 10) : '',
        updated: updatedRaw ? updatedRaw.slice(0, 10) : '',
        originalUrl: altLink,
        thumbnail: rawThumb,
        labels,
        sectionTitles: extractSectionTitles(rawHtml),
        html: cleanBloggerHtml(rawHtml),
      };
    });
  } catch {
    return FALLBACK_POSTS;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const posts = await fetchBloggerPosts();
  const allTitles = Array.from(
    new Set(posts.flatMap((p) => p.sectionTitles))
  ).slice(0, 6);
  const allLabels = Array.from(new Set(posts.flatMap((p) => p.labels)));
  const ogImage = posts[0]?.thumbnail || DEFAULT_OG_IMAGE;

  const title = 'HubTube — HubTube Inc (hubtubeinc.blogspot.com) Featured Videos';
  const snippet = allTitles.slice(0, 3).join(', ');
  const description = `Official HubTube archive for HubTube Inc (hubtubeinc.blogspot.com / Live Story). Watch featured collections including ${snippet} alongside HD Indian & Desi videos on HubTube.`;

  return {
    title,
    description,
    keywords: [
      'HubTube',
      'hubtubeinc',
      'hubtubeinc.blogspot.com',
      'HubTube Inc',
      'HubTube Live Story',
      'HubTube blog',
      ...allLabels,
      ...allTitles,
    ],
    alternates: {
      canonical: PAGE_URL,
    },
    openGraph: {
      type: 'website',
      url: PAGE_URL,
      siteName: 'HubTube',
      title,
      description,
      images: [
        {
          url: ogImage,
          width: 640,
          height: 394,
          alt: 'HubTube Inc Featured Video Collection',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export default async function HubTubeIncPage() {
  const posts = await fetchBloggerPosts();
  const featuredTitles = Array.from(
    new Set(posts.flatMap((p) => p.sectionTitles))
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${PAGE_URL}#webpage`,
        url: PAGE_URL,
        name: 'HubTube — HubTube Inc (hubtubeinc.blogspot.com) Featured Videos',
        description:
          'HubTube Inc official collection archive featuring posts from hubtubeinc.blogspot.com (Live Story) and HD video picks on HubTube.',
        isPartOf: {
          '@type': 'WebSite',
          name: 'HubTube',
          url: 'https://indiansexvideo.tv/',
        },
        about: {
          '@type': 'Organization',
          name: 'HubTube',
          alternateName: ['HubTube Inc', 'Live Story'],
          sameAs: [BLOGGER_URL],
        },
        mainEntity: {
          '@type': 'ItemList',
          name: 'HubTube Inc Featured Titles',
          numberOfItems: featuredTitles.length,
          itemListElement: featuredTitles.map((itemTitle, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: itemTitle,
            url: `${PAGE_URL}#post-0`,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'HubTube',
            item: 'https://indiansexvideo.tv/',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'HubTube Inc Blog',
            item: PAGE_URL,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-black text-[#e5e5e5]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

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
            href={BLOGGER_URL}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="text-xs text-gray-400 hover:text-[#FF9900] transition"
          >
            Original Blogger: hubtubeinc.blogspot.com ↗
          </a>
        </div>

        <header className="mt-6 mb-8">
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            HubTube — <span className="text-[#FF9900]">HubTube Inc</span> Featured Archive
          </h1>
          <p className="text-sm text-gray-400 mt-2">
            Browse featured collections from <strong className="text-gray-200">hubtubeinc.blogspot.com</strong> (Live Story) directly on HubTube, complete with fast mobile viewing and HD Indian &amp; Desi categories.
          </p>
          {featuredTitles.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {featuredTitles.map((t) => (
                <span
                  key={t}
                  className="text-xs bg-[#161616] text-gray-300 px-3 py-1 rounded-full border border-gray-800"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </header>

        <div className="space-y-8">
          {posts.map((post, idx) => (
            <article
              key={post.id}
              id={`post-${idx}`}
              className="bg-[#111] border border-gray-800 rounded-2xl p-5 sm:p-6 overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-gray-800">
                <h2 className="text-lg sm:text-xl font-bold text-[#FF9900]">
                  {post.title}
                </h2>
                {post.published && (
                  <time dateTime={post.published} className="text-xs text-gray-400">
                    {post.published}
                  </time>
                )}
              </div>

              <div
                className="blogger-content space-y-4 text-gray-200 [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-xl [&_img]:mx-auto [&_img]:my-3 [&_a]:inline-block [&_a]:text-[#FF9900] [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-white [&_h3]:my-3"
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
