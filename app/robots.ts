import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [
          'GPTBot',
          'ChatGPT-User',
          'CCBot',
          'ClaudeBot',
          'anthropic-ai',
          'Bytespider',
          'AhrefsBot',
          'SemrushBot',
          'DotBot',
          'MJ12bot',
          'DataForSeoBot',
          'PetalBot',
          'Amazonbot',
        ],
        disallow: '/',
      },
      {
        userAgent: 'Bingbot',
        allow: '/',
        disallow: ['/api/', '/login', '/signup', '/history', '/*?q=', '/*?sort='],
        crawlDelay: 2,
      },
      {
        userAgent: 'YandexBot',
        allow: '/',
        disallow: ['/api/', '/login', '/signup', '/history', '/*?q=', '/*?sort='],
        crawlDelay: 2,
      },
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/login', '/signup', '/history', '/*?q=', '/*?sort='],
      },
    ],
    sitemap: [
      "https://indiansexvideo.tv/sitemap.xml",
      "https://indiansexvideo.tv/video-sitemap.xml",
      "https://indiansexvideo.tv/sitemap-index.xml"
],
  };
}
