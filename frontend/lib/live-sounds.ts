'use client';

import { useEffect, useState } from 'react';
import { API_BASE_URL, hasApi } from './api-config';
import { UploadedSound } from '@/components/UploadedSoundCard';

export interface LiveSoundQuery {
  q?: string;
  category?: string;
  sort?: 'latest' | 'popular' | 'rating';
  featured?: boolean;
  limit?: number;
}

export type LiveStatus = 'disabled' | 'loading' | 'ready' | 'empty' | 'error';

/**
 * Fetches real sounds from the backend. Behavior is intentionally strict:
 * - No backend configured (NEXT_PUBLIC_API_URL unset) -> 'disabled': caller should
 *   show the local demo catalog (dev preview mode).
 * - Backend configured but returns zero rows -> 'empty': caller shows a real empty
 *   state, NOT the demo catalog. This is what makes dummy data actually go away
 *   once you're pointed at a real (empty) production database.
 * - Backend configured but unreachable -> 'error': same, honest empty state.
 */
export function useLiveSounds(query: LiveSoundQuery) {
  const [status, setStatus] = useState<LiveStatus>(hasApi() ? 'loading' : 'disabled');
  const [items, setItems] = useState<UploadedSound[]>([]);
  const key = JSON.stringify(query);

  useEffect(() => {
    if (!hasApi()) { setStatus('disabled'); return; }
    let cancelled = false;
    setStatus('loading');

    const params = new URLSearchParams();
    if (query.q) params.set('q', query.q);
    if (query.category) params.set('category', query.category);
    if (query.sort) params.set('sort', query.sort);
    if (query.featured) params.set('featured', 'true');
    params.set('limit', String(query.limit ?? 24));

    fetch(`${API_BASE_URL}/api/sounds?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('request failed'))))
      .then((data) => {
        if (cancelled) return;
        const mapped: UploadedSound[] = (data.items ?? []).map((s: any) => ({
          id: s.id,
          title: s.title,
          audioUrl: s.audioUrl,
          posterUrl: s.posterUrl,
          durationSeconds: s.durationSeconds,
          waveform: Array.isArray(s.waveformJson) ? s.waveformJson : [],
          fileSizeLabel: s.fileSizeKb ? `${(s.fileSizeKb / 1024).toFixed(1)} MB` : undefined
        }));
        setItems(mapped);
        setStatus(mapped.length ? 'ready' : 'empty');
      })
      .catch(() => { if (!cancelled) setStatus('error'); });

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { status, items };
}
