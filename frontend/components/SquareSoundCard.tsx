'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Sound } from '@/lib/mock-data';
import { playNow, recipeDuration, renderToWavBlob } from '@/lib/synth-engine';
import styles from './SquareSoundCard.module.css';

const CATEGORY_ICONS: Record<string, string> = {
  'UI Sounds': '🖱️', 'Notification': '🔔', 'Button Clicks': '🔘', 'Keyboard': '⌨️',
  'Game Sounds': '🎮', 'Meme': '😂', 'Funny': '🤪', 'Ambient': '🌫️', 'Nature': '🌿',
  'Horror': '👻', 'Anime': '⛩️', 'Cartoon': '🎨', 'Animals': '🐾', 'Vehicles': '🚗',
  'Music Loops': '🎵', 'Cinematic': '🎬', 'Sci-Fi': '🛸', 'Electronic': '🎛️',
  'Voice Effects': '🗣️', 'Podcast': '🎙️', 'Drum Samples': '🥁', 'Instrument Samples': '🎹'
};

export default function SquareSoundCard({ sound }: { sound: Sound }) {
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
    <div className={`${styles.card} ${playing ? styles.playing : ''}`}>
      <span className={styles.icon}>{CATEGORY_ICONS[sound.category] ?? '🔊'}</span>
      <Link href={`/sounds/${sound.slug}`} className={styles.title} title={sound.title}>
        {sound.title}
      </Link>
      <span className={styles.category}>{sound.category}</span>
      <div className={styles.actions}>
        <button className={styles.play} onClick={handlePlay} aria-label={playing ? `Stop ${sound.title}` : `Play ${sound.title}`}>
          {playing ? '❚❚' : '▶'}
        </button>
        <button className={styles.download} onClick={handleDownload} disabled={downloading} aria-label={`Download ${sound.title}`}>
          {downloading ? '…' : '⬇'}
        </button>
      </div>
    </div>
  );
}
