'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Waveform from './Waveform';
import { Sound, formatDuration } from '@/lib/mock-data';
import { playNow, recipeDuration, renderToWavBlob } from '@/lib/synth-engine';
import styles from './SoundCard.module.css';

export default function SoundCard({ sound }: { sound: Sound }) {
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
    playNow(sound.recipe); // real synthesis — oscillators/noise, no audio file
    setPlaying(true);
    timeoutRef.current = setTimeout(() => setPlaying(false), recipeDuration(sound.recipe) * 1000);
  }

  async function handleDownload(e: React.MouseEvent) {
    e.preventDefault();
    if (downloading) return;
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
    <div className={styles.card}>
      <button
        className={styles.playBtn}
        aria-label={playing ? `Stop ${sound.title}` : `Preview ${sound.title}`}
        onClick={handlePlay}
      >
        {playing ? '❚❚' : '▶'}
      </button>

      <div className={styles.waveWrap}>
        <Waveform bars={sound.waveform} animated={playing} height={36} />
      </div>

      <div className={styles.meta}>
        <Link href={`/sounds/${sound.slug}`} className={styles.title}>
          {sound.title}
        </Link>
        <span className={styles.creator}>{sound.creator.name}</span>
      </div>

      <div className={styles.tags}>
        <span className={styles.duration}>{formatDuration(sound.durationSeconds)}</span>
        <span className={sound.price === 0 ? styles.free : styles.price}>
          {sound.price === 0 ? 'Free' : `$${sound.price.toFixed(2)}`}
        </span>
        <button
          className={styles.downloadIcon}
          onClick={handleDownload}
          disabled={downloading}
          aria-label={`Download ${sound.title}`}
          title="Download .wav"
        >
          {downloading ? '…' : '⬇'}
        </button>
      </div>
    </div>
  );
}
