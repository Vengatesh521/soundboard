'use client';

import { useLiveSounds } from '@/lib/live-sounds';
import { hasApi } from '@/lib/api-config';
import { Sound } from '@/lib/mock-data';
import SquareSoundCard from './SquareSoundCard';
import SquareUploadedSoundCard from './SquareUploadedSoundCard';
import styles from '../app/all-sounds/page.module.css';

export default function AllSoundsGrid({ demoSounds }: { demoSounds: Sound[] }) {
  const live = useLiveSounds({ limit: 500 });

  if (!hasApi()) {
    const alphabetical = [...demoSounds].sort((a, b) => a.title.localeCompare(b.title));
    return (
      <>
        <p style={{ color: 'var(--text-dim)', fontSize: 14, marginBottom: 20 }}>
          {alphabetical.length} sounds, no categories, all free — one page, alphabetical order.
        </p>
        <div className={styles.grid}>
          {alphabetical.map((s) => <SquareSoundCard key={s.id} sound={s} />)}
        </div>
      </>
    );
  }

  if (live.status === 'loading') return <p style={{ color: 'var(--text-faint)', fontSize: 13 }}>Loading…</p>;

  if (live.status === 'empty' || live.status === 'error') {
    return <p style={{ color: 'var(--text-faint)', fontSize: 13 }}>No sounds published yet — upload one from the admin dashboard.</p>;
  }

  const alphabetical = [...live.items].sort((a, b) => a.title.localeCompare(b.title));

  return (
    <>
      <p style={{ color: 'var(--text-dim)', fontSize: 14, marginBottom: 20 }}>
        {alphabetical.length} sounds, alphabetical order. Click ▶ to preview, ⬇ to download.
      </p>
      <div className={styles.grid}>
        {alphabetical.map((s) => <SquareUploadedSoundCard key={s.id} sound={s} />)}
      </div>
    </>
  );
}
