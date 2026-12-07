export interface CategoryVideoSummary {
  title?: string;
  keywords?: string;
  length_min?: string | number;
}

export interface CategorySeoPackage {
  label: string;
  seoTitle: string;
  metaDescription: string;
  introParagraph: string;
  secondaryParagraph: string;
  relatedSlugs: string[];
  shouldIndex: boolean;
}

export const EXTRA_CURATED_CATEGORIES: string[] = [
  'Indian Viral Sex',
  'Bengali Bhabhi MMS',
  'Desi Viral Video',
  'Viral Desi MMS',
  'Indian Threesome',
  'Desi College Girl',
  '18+ Web Series',
  'Hindi Hot Web Series',
  'Boomex Web Series',
  'Bindastimes Uncut',
  'Ullu Hot Web Series',
  'Desi Salwar Suit',
  'Desi Saree Bhabhi',
  'Desi MILF',
  'Maharashtra Desi',
  'Marwadi Desi',
  'Rajasthani Village',
  'Bhojpuri Desi MMS',
  'Tamil College Girl',
  'Telugu Aunty',
  'Mallu Aunty MMS',
  'Gujarati Couple',
  'Punjabi Bhabhi',
  'Nepali Desi MMS',
  'Pakistani Couple',
  'Bangladeshi Viral MMS',
  'Devrani Bhabhi',
  'Indian Hotel Couple',
  'Desi Village Khet',
  'Indian Stripchat Live',
  'Desi Nighty Aunty',
  'Padosan Bhabhi',
  'Indian Car Sex',
  'Desi Maid',
  'Indian Balcony',
];

interface HandcraftedEntry {
  title: string;
  meta: string;
  p1: string;
  p2: string;
  related: string[];
}

const HANDCRAFTED_CATEGORIES: Record<string, HandcraftedEntry> = {
  'indian-viral-sex': {
    title: 'Indian Viral Sex Videos – Trending Desi MMS & Leaked Clips | IndianSexVideo.tv',
    meta: 'Stream trending Indian viral sex videos, authentic Desi MMS clips, and mobile recordings updated daily in HD on IndianSexVideo.tv.',
    p1: 'Browse the newest Indian viral sex videos and circulating Desi MMS clips gathered from across South Asia. Every clip is screened for working playback and organized so you can jump straight into real amateur recordings without dead links.',
    p2: 'Mobile viewers account for over 90% of traffic on this feed, so thumbnails, duration tags, and fast-loading players are tuned for instant playback on 4G and 5G connections.',
    related: ['viral-desi-mms', 'desi-viral-video', 'desi-college-girl', 'bengali-bhabhi-mms', 'indian-stripchat-live', '18-web-series'],
  },
  'bengali-bhabhi-mms': {
    title: 'Bengali Bhabhi MMS & Kolkata Homemade Sex Videos | IndianSexVideo.tv',
    meta: 'Watch authentic Bengali bhabhi MMS, Kolkata couple clips, and regional homemade scenes streaming free in HD on IndianSexVideo.tv.',
    p1: 'Explore curated Bengali bhabhi MMS and Kolkata homemade recordings featuring real couples, saree-clad housewives, and intimate bedroom clips. Regional Bengali uploads remain among the most requested searches on IndianSexVideo.tv.',
    p2: 'Use the video duration badges and keyword tags below each thumbnail to filter between short mobile MMS clips and longer uncut couple sessions.',
    related: ['desi-saree-bhabhi', 'desi-milf', 'bangladeshi-viral-mms', 'bhojpuri-desi-mms', 'devrani-bhabhi', 'viral-desi-mms'],
  },
  'viral-desi-mms': {
    title: 'Viral Desi MMS Videos – Real Indian Amateur & Couple Clips | IndianSexVideo.tv',
    meta: 'Watch viral Desi MMS videos, private Indian couple recordings, and trending amateur clips in HD on IndianSexVideo.tv.',
    p1: 'This feed tracks high-engagement viral Desi MMS uploads, focusing on genuine amateur recordings, hotel room encounters, and private couple clips rather than scripted studio trailers.',
    p2: 'New entries are refreshed continuously and paired with related regional tags so you can discover similar Indian and Desi clips in one tap.',
    related: ['indian-viral-sex', 'desi-viral-video', 'indian-hotel-couple', 'desi-college-girl', 'punjabi-bhabhi', 'gujarati-couple'],
  },
  '18-web-series': {
    title: '18+ Hindi Web Series – Uncut Bold OTT Episodes & Scenes | IndianSexVideo.tv',
    meta: 'Watch 18+ Hindi web series episodes, bold Indian OTT scenes, and uncut drama clips streaming free in HD on IndianSexVideo.tv.',
    p1: 'Stream full scenes and trending episodes from popular 18+ Hindi web series and independent Indian OTT platforms. Rather than hunting across broken file hosts, you can browse indexed episodes with clear titles and runtime indicators.',
    p2: 'Explore dedicated sub-collections for Boomex, Bindastimes, and Hindi romance series using the related links above.',
    related: ['hindi-hot-web-series', 'boomex-web-series', 'bindastimes-uncut', 'ullu-hot-web-series', 'devrani-bhabhi', 'indian-viral-sex'],
  },
  'boomex-web-series': {
    title: 'Boomex Web Series 18+ – Latest Uncut Hindi Episodes | IndianSexVideo.tv',
    meta: 'Stream Boomex web series 18+ episodes and uncut Hindi bold scenes in HD on IndianSexVideo.tv.',
    p1: 'Catch the latest Boomex web series releases and featured 18+ Hindi episodes in one organized archive. Each listing highlights episode titles, cast tags, and playback duration for quick mobile browsing.',
    p2: 'Looking for similar bold OTT releases? Jump directly into Bindastimes Uncut or our main 18+ Hindi Web Series hub.',
    related: ['18-web-series', 'bindastimes-uncut', 'hindi-hot-web-series', 'ullu-hot-web-series', 'desi-saree-bhabhi', 'desi-milf'],
  },
  'bindastimes-uncut': {
    title: 'Bindastimes Uncut Web Series – 18+ Hindi Episodes & Clips | IndianSexVideo.tv',
    meta: 'Watch Bindastimes uncut web series episodes and bold Hindi 18+ scenes free in HD on IndianSexVideo.tv.',
    p1: 'Browse Bindastimes uncut episodes and featured 18+ Hindi drama scenes formatted for fast browser streaming without external app downloads.',
    p2: 'Compare episode lengths and viewer ratings directly from the grid below, or switch to Boomex and Hindi Hot Web Series.',
    related: ['18-web-series', 'boomex-web-series', 'hindi-hot-web-series', 'ullu-hot-web-series', 'padosan-bhabhi', 'devrani-bhabhi'],
  },
  'desi-salwar-suit': {
    title: 'Desi Salwar Suit Sex Videos – Indian Girl & Bhabhi Clips | IndianSexVideo.tv',
    meta: 'Watch Desi salwar suit sex videos featuring Indian college girls, Punjabi bhabhis, and homemade couple clips in HD on IndianSexVideo.tv.',
    p1: 'Discover curated Desi salwar suit videos showcasing Indian girls and housewives in traditional outfits across authentic homemade and couple recordings.',
    p2: 'Pair this collection with Desi Saree Bhabhi, Punjabi Bhabhi, and Desi Nighty Aunty for more traditional Indian outfit scenes.',
    related: ['desi-saree-bhabhi', 'punjabi-bhabhi', 'desi-nighty-aunty', 'desi-college-girl', 'gujarati-couple', 'bengali-bhabhi-mms'],
  },
  'marwadi-desi': {
    title: 'Marwadi Desi Sex Videos – Rajasthani Couple & Village MMS | IndianSexVideo.tv',
    meta: 'Stream Marwadi Desi sex videos, Rajasthani couple recordings, and regional village MMS clips in HD on IndianSexVideo.tv.',
    p1: 'Explore regional Marwadi Desi and Rajasthani amateur recordings featuring authentic local couples and homemade mobile clips from Rajasthan.',
    p2: 'Browse related North and West Indian collections including Rajasthani Village, Gujarati Couple, and Desi Village Khet.',
    related: ['rajasthani-village', 'gujarati-couple', 'desi-village-khet', 'bhojpuri-desi-mms', 'desi-salwar-suit', 'viral-desi-mms'],
  },
  'tamil-college-girl': {
    title: 'Tamil College Girl Sex Videos – South Indian & Mallu MMS | IndianSexVideo.tv',
    meta: 'Watch Tamil college girl sex videos, Chennai couple clips, and South Indian amateur MMS in HD on IndianSexVideo.tv.',
    p1: 'Stream curated Tamil college girl and South Indian couple clips featuring authentic regional recordings from Tamil Nadu and neighboring states.',
    p2: 'Explore nearby South Indian categories including Telugu Aunty and Mallu Aunty MMS for more regional amateur feeds.',
    related: ['telugu-aunty', 'mallu-aunty-mms', 'desi-college-girl', 'indian-hotel-couple', 'viral-desi-mms', 'desi-saree-bhabhi'],
  },
  'telugu-aunty': {
    title: 'Telugu Aunty Sex Videos – Hyderabad & Andhra Desi MMS | IndianSexVideo.tv',
    meta: 'Watch Telugu aunty sex videos, Hyderabad homemade clips, and Andhra Desi MMS streaming free in HD on IndianSexVideo.tv.',
    p1: 'Browse Telugu aunty and South Indian housewife recordings from Hyderabad, Vijayawada, and across Andhra Pradesh and Telangana.',
    p2: 'Check out Mallu Aunty MMS, Tamil College Girl, and Desi Saree Bhabhi for related regional collections.',
    related: ['mallu-aunty-mms', 'tamil-college-girl', 'desi-saree-bhabhi', 'desi-milf', 'desi-nighty-aunty', 'indian-viral-sex'],
  },
  'mallu-aunty-mms': {
    title: 'Mallu Aunty MMS – Kerala Homemade & South Indian Videos | IndianSexVideo.tv',
    meta: 'Watch Mallu aunty MMS, Kerala couple homemade clips, and South Indian amateur videos in HD on IndianSexVideo.tv.',
    p1: 'Explore authentic Mallu aunty MMS and Kerala homemade recordings featuring real South Indian couples and intimate amateur scenes.',
    p2: 'Switch seamlessly between Telugu Aunty, Tamil College Girl, and Desi Nighty Aunty using the related niche bar.',
    related: ['telugu-aunty', 'tamil-college-girl', 'desi-nighty-aunty', 'desi-milf', 'desi-saree-bhabhi', 'viral-desi-mms'],
  },
};

const STOP_SLUGS = new Set([
  'the', 'and', 'for', 'with', 'from', 'of', 'in', 'on', 'at', 'to', 'a', 'an',
  'is', 'are', 'was', 'were', 'be', 'been', 'by', 'or', 'as', 'it', 'this', 'that',
  'archive', 'undefined', 'null', 'nan', 'page', 'category', 'watch', 'video', 'videos',
]);

const DEFAULT_RELATED = [
  'indian-viral-sex',
  'bengali-bhabhi-mms',
  'viral-desi-mms',
  '18-web-series',
  'desi-salwar-suit',
  'telugu-aunty',
];

function humanizeSlug(rawSlug: string): string {
  return decodeURIComponent(rawSlug || '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}


export function normalizeSearchQuery(raw: string): string {
  const q = String(raw || '').toLowerCase().trim();
  if (!q) return 'indian desi';
  if (q === 'indian teens' || q === 'desi teens') return 'indian teen';
  if (q === '18+' || q === '18 plus') return 'indian teen';
  return raw.replace(/\s*18\+/g, '').trim() || 'indian desi';
}

export function buildCategorySeoPackage(
  rawSlug: string,
  pageNum: number,
  videos: CategoryVideoSummary[]
): CategorySeoPackage {
  const cleanSlug = decodeURIComponent(rawSlug || '').toLowerCase().trim();
  const label = humanizeSlug(cleanSlug) || 'Indian & Desi';
  const words = cleanSlug.split(/[-_]+/).filter(Boolean);
  const isStopOrGarbage =
    cleanSlug.length < 3 ||
    /^\d+$/.test(cleanSlug) ||
    (words.length > 0 && words.every((w) => STOP_SLUGS.has(w)));

  const hasEnoughVideos = Array.isArray(videos) && videos.length >= 4;
  const shouldIndex = pageNum === 1 && !isStopOrGarbage && hasEnoughVideos;

  const handcrafted = HANDCRAFTED_CATEGORIES[cleanSlug];
  if (handcrafted) {
    return {
      label,
      seoTitle: pageNum > 1 ? `${label} Videos – Page ${pageNum} | IndianSexVideo.tv` : handcrafted.title,
      metaDescription: handcrafted.meta,
      introParagraph: handcrafted.p1,
      secondaryParagraph: handcrafted.p2,
      relatedSlugs: handcrafted.related,
      shouldIndex,
    };
  }

  // Build genuinely data-grounded copy from the live videos returned on this specific category
  const tagCounts = new Map<string, number>();
  let totalMinutes = 0;
  let countedDurations = 0;

  for (const v of videos.slice(0, 24)) {
    if (v.keywords) {
      for (const rawTag of v.keywords.split(',')) {
        const tag = rawTag.trim().toLowerCase();
        if (tag.length >= 3 && tag.length <= 28 && tag !== cleanSlug.replace(/-/g, ' ')) {
          tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
        }
      }
    }
    if (v.length_min) {
      const rawLen = String(v.length_min); const parts = rawLen.includes(':') ? rawLen.split(':').map(Number) : [Number(rawLen), 0];
      if (parts.length === 2 && !Number.isNaN(parts[0])) {
        totalMinutes += parts[0] + parts[1] / 60;
        countedDurations += 1;
      }
    }
  }

  const topTags = Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([t]) => t);

  const avgMin = countedDurations > 0 ? Math.max(1, Math.round(totalMinutes / countedDurations)) : 0;
  const tagPhrase = topTags.length > 0 ? ` Frequently paired tags in this feed include ${topTags.join(', ')}.` : '';
  const durationPhrase =
    avgMin > 0
      ? ` Currently indexing ${videos.length} playable clips on this page with an average runtime around ${avgMin} min.`
      : ` Currently indexing ${videos.length} playable HD clips formatted for fast mobile and desktop playback.`;

  return {
    label,
    seoTitle:
      pageNum > 1
        ? `${label} Sex Videos – Page ${pageNum} | IndianSexVideo.tv`
        : `${label} Sex Videos – Free HD Indian & Desi Clips | IndianSexVideo.tv`,
    metaDescription: `Watch ${label} HD sex videos and curated Indian & Desi clips streaming free on IndianSexVideo.tv.${tagPhrase}`.slice(0, 160),
    introParagraph: `Explore curated ${label} videos and authentic Indian & Desi streaming clips on IndianSexVideo.tv.${tagPhrase}`,
    secondaryParagraph: `${durationPhrase.trim()} Every video opens directly in your browser without external app installs.`,
    relatedSlugs: DEFAULT_RELATED.filter((s) => s !== cleanSlug).slice(0, 6),
    shouldIndex,
  };
}
