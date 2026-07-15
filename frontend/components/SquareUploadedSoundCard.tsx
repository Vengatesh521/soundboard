'use client';

import { useRef, useState } from 'react';
import Waveform from './Waveform';
import { UploadedSound } from './UploadedSoundCard';
import styles from './SquareSoundCard.module.css';

export default function SquareUploadedSoundCard({ sound }: { sound: UploadedSound }) {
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
    a.download = sound.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.click();
  }

  return (
    <div className={styles.card}>
      {sound.posterUrl ? (
        <img src={sound.posterUrl} alt="" style={{ width: '100%', height: 48, objectFit: 'cover', borderRadius: 8, marginBottom: 6 }} />
      ) : (
        <span className={styles.category}>Uploaded</span>
      )}
      <span className={styles.title} title={sound.title}>{sound.title}</span>
      <div className={styles.waveWrap}>
        <Waveform bars={sound.waveform} animated={playing} height={26} color="var(--signal)" />
      </div>
      <div className={styles.actions}>
        <button className={styles.playBtn} onClick={toggle} aria-label={playing ? `Stop ${sound.title}` : `Play ${sound.title}`}>
          {playing ? '❚❚' : '▶'}
        </button>
        <button className={styles.downloadBtn} onClick={download} aria-label={`Download ${sound.title}`}>⬇</button>
      </div>
    </div>
  );
}
