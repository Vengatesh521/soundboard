'use client';

import { useEffect, useState } from 'react';
import CardGrid from './CardGrid';
import PackCard from './PackCard';
import { SamplePack } from '@/lib/mock-data';
import { API_BASE_URL, hasApi } from '@/lib/api-config';

export default function PacksSection({ fallback }: { fallback: SamplePack[] }) {
  const [status, setStatus] = useState<'disabled' | 'loading' | 'ready' | 'empty' | 'error'>(hasApi() ? 'loading' : 'disabled');
  const [packs, setPacks] = useState<SamplePack[]>([]);

  useEffect(() => {
    if (!hasApi()) return;
    let cancelled = false;

    fetch(`${API_BASE_URL}/api/packs?featured=true&limit=4`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (cancelled) return;
        const mapped: SamplePack[] = (data.items ?? []).map((p: any) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          creator: { id: p.creator.id, name: p.creator.displayName, handle: p.creator.handle, avatarUrl: p.creator.avatarUrl ?? '', verified: false, followers: 0 },
          price: Number(p.price),
          soundCount: p.soundIds?.length ?? 0,
          coverColor: '#29e7cd',
          posterUrl: p.coverUrl ?? undefined
        }));
        setPacks(mapped);
        setStatus(mapped.length ? 'ready' : 'empty');
      })
      .catch(() => { if (!cancelled) setStatus('error'); });

    return () => { cancelled = true; };
  }, []);

  if (status === 'disabled') {
    return <CardGrid cols={4}>{fallback.map((p) => <PackCard key={p.id} pack={p} />)}</CardGrid>;
  }
  if (status === 'loading') return <p style={{ color: 'var(--text-faint)', fontSize: 13 }}>Loading…</p>;
  if (status === 'empty' || status === 'error') {
    return <p style={{ color: 'var(--text-faint)', fontSize: 13 }}>No sample packs published yet — upload one as a "bundle" from the admin dashboard.</p>;
  }
  return <CardGrid cols={4}>{packs.map((p) => <PackCard key={p.id} pack={p} />)}</CardGrid>;
}
