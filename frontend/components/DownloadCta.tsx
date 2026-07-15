'use client';

import { useState } from 'react';
import { Sound } from '@/lib/mock-data';
import { renderToWavBlob } from '@/lib/synth-engine';
import styles from '../app/sounds/[id]/page.module.css';

export default function DownloadCta({ sound }: { sound: Sound }) {
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    if (sound.price > 0) {
      // Paid sounds go through checkout in production (Stripe) — see backend/src/controllers/checkout.controller.ts
      alert(`This would start Stripe checkout for $${sound.price.toFixed(2)}.`);
      return;
    }
    setBusy(true);
    try {
      const blob = await renderToWavBlob(sound.recipe);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${sound.slug}.wav`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button className={styles.download} onClick={handleClick} disabled={busy}>
      {busy ? 'Rendering…' : sound.price === 0 ? 'Free Download' : `Buy for $${sound.price.toFixed(2)}`}
    </button>
  );
}
