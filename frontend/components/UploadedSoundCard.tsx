'use client';

import { useRef, useState } from 'react';
import Waveform from './Waveform';
import styles from './SoundCard.module.css';

export interface UploadedSound {
  id: string;
  title: string;
  audioUrl: string;
  posterUrl?: string;
  durationSeconds: number;
  waveform: number[];
  fileSizeLabel?: string;
}

/** Same look as SoundCard, but plays a real <audio> file instead of a synth recipe —
 *  this is what renders admin-uploaded tracks in the Popular section. */
export default function UploadedSoundCard({ sound }: { sound: UploadedSound }) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  function toggle() {
    if (!audioRef.current) {
      audioRef.current = new Audio(sound.audioUrl);
      audioRef.current.addEventListener('ended', () => setPlaying(false));
    }
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play();
      setPlaying(true);
    }
  }

  function download() {
    const a = document.createElement('a');
    a.href = sound.audioUrl;
    a.download = `${sound.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    a.click();
  }

  return (
    <div className={styles.card}>
      {sound.posterUrl ? (
        <img
          src={sound.posterUrl}
          alt=""
          style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
        />
      ) : (
        <button className={styles.playBtn} aria-label={playing ? `Stop ${sound.title}` : `Play ${sound.title}`} onClick={toggle}>
          {playing ? '❚❚' : '▶'}
        </button>
      )}
      {sound.posterUrl && (
        <button
          className={styles.playBtn}
          style={{ width: 32, height: 32, fontSize: 11 }}
          aria-label={playing ? `Stop ${sound.title}` : `Play ${sound.title}`}
          onClick={toggle}
        >
          {playing ? '❚❚' : '▶'}
        </button>
      )}
      <div className={styles.waveWrap}>
        <Waveform bars={sound.waveform} animated={playing} height={36} color="var(--signal)" />
      </div>
      <div className={styles.meta}>
        <span className={styles.title}>{sound.title}</span>
        <span className={styles.creator}>Uploaded by admin{sound.fileSizeLabel ? ` · ${sound.fileSizeLabel}` : ''}</span>
      </div>
      <div className={styles.tags}>
        <span className={styles.free}>Free</span>
        <button
          onClick={download}
          aria-label={`Download ${sound.title}`}
          style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', fontSize: 16 }}
        >
          ⬇
        </button>
      </div>
    </div>
  );
}
