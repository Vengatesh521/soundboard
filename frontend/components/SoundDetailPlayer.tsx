'use client';

import { useEffect, useRef, useState } from 'react';
import Waveform from './Waveform';
import { Sound } from '@/lib/mock-data';
import { playNow, recipeDuration, renderToWavBlob } from '@/lib/synth-engine';
import styles from '../app/sounds/[id]/page.module.css';

export default function SoundDetailPlayer({ sound }: { sound: Sound }) {
  const [playing, setPlaying] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  function handlePlay() {
    if (playing) {
      clearTimeout(timeoutRef.current);
      setPlaying(false);
      return;
    }
    playNow(sound.recipe);
    setPlaying(true);
    timeoutRef.current = setTimeout(() => setPlaying(false), recipeDuration(sound.recipe) * 1000);
  }

  async function handleDownload() {
    setDownloading(true);
    try {
      const blob = await renderToWavBlob(sound.recipe);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${sound.slug}.wav`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <>
      <button className={styles.playBtn} aria-label={playing ? 'Stop preview' : 'Play preview'} onClick={handlePlay}>
        {playing ? '❚❚' : '▶'}
      </button>
      <Waveform bars={sound.waveform} height={64} animated={playing} />
      <button
        onClick={handleDownload}
        disabled={downloading}
        style={{
          flexShrink: 0, background: 'var(--bg-inset)', border: '1px solid var(--line)',
          borderRadius: 999, padding: '10px 16px', color: 'var(--text)', fontSize: 12, cursor: 'pointer'
        }}
      >
        {downloading ? 'Rendering…' : `.wav ↓`}
      </button>
    </>
  );
}
