import { API_BASE_URL } from './api-config';

export interface LiveSoundDetail {
  id: string;
  title: string;
  categoryName: string;
  creatorName: string;
  creatorHandle: string;
  price: number;
  durationSeconds: number;
  fileFormat: string;
  fileSizeKb: number;
  downloads: number;
  views: number;
  rating: number;
  tags: string[];
  audioUrl: string;
  posterUrl?: string;
  waveform: number[];
}

/** Server-side fetch by slug — used directly in the sound detail page component
 *  (an async server component), not a client hook. Returns null on any failure
 *  so the caller can fall back to demo data without special-casing errors. */
export async function getLiveSound(slug: string): Promise<LiveSoundDetail | null> {
  if (!API_BASE_URL) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/api/sounds/${slug}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const s = await res.json();
    return {
      id: s.id,
      title: s.title,
      categoryName: s.category?.name ?? 'Uncategorized',
      creatorName: s.creator?.displayName ?? 'Unknown creator',
      creatorHandle: s.creator?.handle ?? '',
      price: Number(s.price ?? 0),
      durationSeconds: s.durationSeconds ?? 0,
      fileFormat: s.fileFormat ?? 'MP3',
      fileSizeKb: s.fileSizeKb ?? 0,
      downloads: s.downloads ?? 0,
      views: s.views ?? 0,
      rating: s.ratings?.length ? s.ratings.reduce((a: number, r: any) => a + r.value, 0) / s.ratings.length : 0,
      tags: s.tags ?? [],
      audioUrl: s.audioUrl,
      posterUrl: s.posterUrl ?? undefined,
      waveform: Array.isArray(s.waveformJson) ? s.waveformJson : []
    };
  } catch {
    return null;
  }
}
