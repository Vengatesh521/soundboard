'use client';

import { useLiveSounds } from '@/lib/live-sounds';
import { hasApi } from '@/lib/api-config';
import { Sound } from '@/lib/mock-data';
import CardGrid from './CardGrid';
import SoundCard from './SoundCard';
import UploadedSoundCard from './UploadedSoundCard';

export default function SearchResults({ q, demoResults }: { q: string; demoResults: Sound[] }) {
  const live = useLiveSounds({ q: q || undefined, limit: 48 });

  if (!hasApi()) {
    return (
      <>
        <div style={{ fontSize: 13, color: 'var(--text-dim)', marginBottom: 18 }}>
          {demoResults.length} results{q && <> for "{q}"</>}
        </div>
        <CardGrid cols={2}>
          {demoResults.map((s) => <SoundCard key={s.id} sound={s} />)}
        </CardGrid>
      </>
    );
  }

  if (live.status === 'loading') return <p style={{ color: 'var(--text-faint)', fontSize: 13 }}>Searching…</p>;

  if (live.status === 'empty' || live.status === 'error') {
    return (
      <p style={{ color: 'var(--text-faint)', fontSize: 13 }}>
        {q ? `No results for "${q}".` : 'No sounds published yet — upload one from the admin dashboard.'}
      </p>
    );
  }

  return (
    <>
      <div style={{ fontSize: 13, color: 'var(--text-dim)', marginBottom: 18 }}>
        {live.items.length} result{live.items.length === 1 ? '' : 's'}{q && <> for "{q}"</>}
      </div>
      <CardGrid cols={2}>
        {live.items.map((s) => <UploadedSoundCard key={s.id} sound={s} />)}
      </CardGrid>
    </>
  );
}
