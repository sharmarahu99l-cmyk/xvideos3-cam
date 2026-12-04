import ExoHeaderNativeAd from './components/ExoHeaderNativeAd';
import InstantProgressBar from './components/InstantProgressBar';
import DeferredAdScripts from './DeferredAdScripts';
import ExoGlobalAds from './ExoGlobalAds';
import type { Metadata } from 'next';
import AgeGate from './AgeGate';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://indiansexvideo.tv'),
  applicationName: 'HubTube',
  title: {
    default: 'HubTube — Indian & Desi HD Sex Videos & Viral Desi MMS',
    template: '%s | HubTube',
  },
  description:
    'Watch curated HD Indian and Desi sex videos, viral Desi MMS, Indian amateur, Bhabhi, and Telugu clips streaming free on HubTube.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    siteName: 'HubTube',
    type: 'website',
    url: 'https://indiansexvideo.tv/',
    title: 'HubTube — Indian & Desi HD Sex Videos & Viral Desi MMS',
    description:
      'Watch curated HD Indian and Desi sex videos, viral Desi MMS, Indian amateur, Bhabhi, and Telugu clips streaming free on HubTube.',
  },
  other: {
    RATING: 'RTA-5042-1996-1400-1577-RTA',
    rating: 'adult',
    'google-adsense-account': 'ca-pub-2014909859491780',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const siteGraphSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': 'https://indiansexvideo.tv/#website',
        name: 'HubTube',
        alternateName: ['HubTube TV', 'HubTube Desi'],
        url: 'https://indiansexvideo.tv/',
        publisher: { '@id': 'https://indiansexvideo.tv/#organization' },
        potentialAction: {
          '@type': 'SearchAction',
          target: 'https://indiansexvideo.tv/?q={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'Organization',
        '@id': 'https://indiansexvideo.tv/#organization',
        name: 'HubTube',
        url: 'https://indiansexvideo.tv/',
        logo: 'https://indiansexvideo.tv/icon',
      },
    ],
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://static-ca-cdn.eporner.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://static-ca-cdn.eporner.com" />
        <meta name="RATING" content="RTA-5042-1996-1400-1577-RTA" />
        <meta name="rating" content="adult" />
        <meta name="google-adsense-account" content="ca-pub-2014909859491780" />
        <meta name="6a97888e-site-verification" content="0341a595b464c7e0c932ab9ace1ca86a" />
      </head>
      <body className="bg-[#0a0a0a] text-[#ddd]">
        <InstantProgressBar />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteGraphSchema) }}
        />
        <AgeGate />
        <ExoHeaderNativeAd />
        {children}
        <ExoGlobalAds />
        <DeferredAdScripts />
      </body>
    </html>
  );
}
