'use client';

import { useRef, useState } from 'react';
import Waveform from './Waveform';
import { LiveSoundDetail } from '@/lib/fetch-sound';
import styles from '../app/sounds/[id]/page.module.css';

export default function RealSoundDetailPlayer({ sound }: { sound: LiveSoundDetail }) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  function toggle() {
    if (!audioRef.current) {
      audioRef.current = new Audio(sound.audioUrl);
      audioRef.current.addEventListener('ended', () => setPlaying(false));
    }
    if (playing) { audioRef.current.pause(); setPlaying(false); }
    else { audioRef.current.play(); setPlaying(true); }
  }

  function download() {
    const a = document.createElement('a');
    a.href = sound.audioUrl;
    a.download = `${sound.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    a.click();
  }

  return (
    <>
      <button className={styles.playBtn} onClick={toggle} aria-label={playing ? 'Stop preview' : 'Play preview'}>
        {playing ? '❚❚' : '▶'}
      </button>
      <Waveform bars={sound.waveform.length ? sound.waveform : Array(40).fill(0.4)} height={64} animated={playing} color="var(--signal)" />
    </>
  );
}

export function RealDownloadCta({ sound }: { sound: LiveSoundDetail }) {
  function download() {
    if (sound.price > 0) {
      alert(`This would start Stripe checkout for $${sound.price.toFixed(2)}.`);
      return;
    }
    const a = document.createElement('a');
    a.href = sound.audioUrl;
    a.download = `${sound.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    a.click();
  }

  return (
    <button className={styles.download} onClick={download}>
      {sound.price === 0 ? 'Free Download' : `Buy for $${sound.price.toFixed(2)}`}
    </button>
  );
}
