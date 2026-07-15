'use client';

import LiveSoundGrid from './LiveSoundGrid';
import { Sound } from '@/lib/mock-data';

/** Thin wrapper around LiveSoundGrid for the homepage Popular section —
 *  kept as its own component since it's referenced by name from the homepage
 *  and carries the "featured" query specifically. */
export default function PopularSection({ fallback }: { fallback: Sound[] }) {
  return (
    <LiveSoundGrid
      query={{ featured: true, limit: 4 }}
      fallback={fallback}
      cols={2}
      emptyLabel="No featured sounds yet — upload one from the admin dashboard and check 'Feature in Popular section'."
    />
  );
}
