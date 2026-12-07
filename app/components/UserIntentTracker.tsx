'use client';

import { useEffect } from 'react';

export const INTENT_STORAGE_KEY = 'isv_user_intent_v2';
export const RECENT_SEARCHES_KEY = 'isv_recent_searches_v1';
export const INTENT_COOKIE_NAME = 'isv_intent_kw';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'into', 'video', 'videos', 'full',
  'hd', '4k', '1080p', 'new', 'hot', 'free', 'watch', 'online', 'having',
  'gets', 'get', 'her', 'his', 'she', 'him', 'they', 'them', 'this', 'that',
  'in', 'on', 'at', 'to', 'of', 'a', 'an', 'is', 'are', 'by', 'part',
  'clip', 'clips', 'scene', 'scenes', 'episode', 'porn', 'sex', 'xxx',
  '18+', '18', 'tube', 'hub',
]);

export function extractClientKeywords(text: string): string[] {
  if (!text) return [];
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  const bigrams: string[] = [];
  for (let i = 0; i < words.length - 1 && bigrams.length < 3; i++) {
    bigrams.push(`${words[i]} ${words[i + 1]}`);
  }
  return Array.from(new Set([...bigrams, ...words])).slice(0, 8);
}

export function saveUserIntent(terms: string[], rawSearchQuery?: string) {
  if (typeof window === 'undefined') return;
  const cleanTerms = terms.map((t) => t.toLowerCase().trim()).filter(Boolean);
  if (cleanTerms.length === 0) return;

  try {
    const raw = localStorage.getItem(INTENT_STORAGE_KEY);
    const existing: string[] = raw ? JSON.parse(raw) : [];
    const merged = Array.from(
      new Set([...cleanTerms, ...(Array.isArray(existing) ? existing : [])])
    ).slice(0, 20);
    localStorage.setItem(INTENT_STORAGE_KEY, JSON.stringify(merged));

    const cookieVal = encodeURIComponent(merged.slice(0, 6).join('|'));
    document.cookie = `${INTENT_COOKIE_NAME}=${cookieVal}; path=/; max-age=2592000; SameSite=Lax`;
  } catch {}

  if (rawSearchQuery && rawSearchQuery.trim()) {
    try {
      const qClean = rawSearchQuery.trim();
      const rawS = localStorage.getItem(RECENT_SEARCHES_KEY);
      const prevS: string[] = rawS ? JSON.parse(rawS) : [];
      const mergedS = [
        qClean,
        ...(Array.isArray(prevS)
          ? prevS.filter((x) => x.toLowerCase() !== qClean.toLowerCase())
          : []),
      ].slice(0, 8);
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(mergedS));
    } catch {}
  }
}

export default function UserIntentTracker() {
  useEffect(() => {
    const handleClickCapture = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const watchAnchor = target?.closest('a[href*="/watch/"]') as HTMLAnchorElement | null;
      if (!watchAnchor) return;

      const titleAttr = watchAnchor.getAttribute('data-video-title') || '';
      const kwAttr = watchAnchor.getAttribute('data-video-keywords') || '';
      const textFallback = watchAnchor.textContent || '';
      const extracted = extractClientKeywords(`${titleAttr} ${kwAttr} ${textFallback}`);

      if (extracted.length > 0) {
        saveUserIntent(extracted);
      }
    };

    document.addEventListener('click', handleClickCapture, true);
    return () => document.removeEventListener('click', handleClickCapture, true);
  }, []);

  return null;
}
