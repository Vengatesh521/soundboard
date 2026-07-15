'use client';

import Waveform from './Waveform';
import styles from './Hero.module.css';

const heroWave = Array.from({ length: 64 }, () => 0.2 + Math.random() * 0.8);

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={`container ${styles.inner}`}>
        <span className={styles.eyebrow}>22 categories · 40,000+ sounds</span>
        <h1 className={styles.headline}>
          Every sound your project<br />will ever need.
        </h1>
        <p className={styles.sub}>
          UI clicks, meme drops, music loops, cinematic hits — made by real
          creators, free or paid, ready to preview and download in seconds.
        </p>

        <form action="/search" className={styles.searchBar}>
          <input name="q" type="search" placeholder="Try “vine boom” or “keyboard click”…" />
          <button type="submit">Search</button>
        </form>

        <div className={styles.pills}>
          {['Meme', 'UI Sounds', 'Music Loops', 'Horror', 'Game Sounds'].map((c) => (
            <a key={c} href={`/category/${c.toLowerCase().replace(/\s+/g, '-')}`}>{c}</a>
          ))}
        </div>
      </div>

      <div className={styles.waveBand}>
        <Waveform bars={heroWave} animated height={90} color="var(--wave-dim)" />
      </div>
    </section>
  );
}
