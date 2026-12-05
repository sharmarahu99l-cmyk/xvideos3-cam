import type { Metadata } from 'next';
import PornstarsClient from './PornstarsClient';
import { ALL_PORNSTARS } from '../lib/seoData';
import { resolveUniqueFixedThumbs } from '../lib/mediaThumbResolver';

export const revalidate = 604800;

export const metadata: Metadata = {
  title: 'Top Pornstars & Trending Models | IndianSexVideo.tv - IndianSexVideo',
  description:
    'Explore top pornstars and trending adult models in HD and 4K on IndianSexVideo.tv (indiansexvideo.tv).',
  alternates: { canonical: '/pornstars' },
};

export default async function PornstarsPage() {
  const initialThumbs = await resolveUniqueFixedThumbs(ALL_PORNSTARS, true);
  return <PornstarsClient initialThumbs={initialThumbs} />;
}