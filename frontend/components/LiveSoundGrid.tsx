'use client';

import CardGrid from './CardGrid';
import SoundCard from './SoundCard';
import UploadedSoundCard from './UploadedSoundCard';
import { Sound } from '@/lib/mock-data';
import { useLiveSounds, LiveSoundQuery } from '@/lib/live-sounds';

export default function LiveSoundGrid({
  query,
  fallback,
  cols = 2,
  emptyLabel = 'No sounds here yet.'
}: {
  query: LiveSoundQuery;
  fallback: Sound[];
  cols?: number;
  emptyLabel?: string;
}) {
  const { status, items } = useLiveSounds(query);

  if (status === 'disabled') {
    return (
      <CardGrid cols={cols}>
        {fallback.map((s) => <SoundCard key={s.id} sound={s} />)}
      </CardGrid>
    );
  }

  if (status === 'loading') {
    return <p style={{ color: 'var(--text-faint)', fontSize: 13 }}>Loading…</p>;
  }

  if (status === 'empty' || status === 'error') {
    return (
      <p style={{ color: 'var(--text-faint)', fontSize: 13 }}>
        {emptyLabel}{status === 'error' && ' (backend unreachable — check the API is running)'}
      </p>
    );
  }

  return (
    <CardGrid cols={cols}>
      {items.map((s) => <UploadedSoundCard key={s.id} sound={s} />)}
    </CardGrid>
  );
}
