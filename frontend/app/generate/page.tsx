'use client';

import { useState } from 'react';
import Waveform from '@/components/Waveform';
import { promptToRecipe } from '@/lib/prompt-to-recipe';
import { playNow, recipeDuration, renderToWavBlob, computeWaveform, Recipe } from '@/lib/synth-engine';
import styles from './page.module.css';

const EXAMPLES = ['deep bass drop', 'laser zap', 'cartoon boing', 'sad trombone fail', 'notification ping', 'wind blowing through trees', 'retro coin pickup'];

export default function GeneratePage() {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<{ recipe: Recipe; label: string; bars: number[] } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [downloading, setDownloading] = useState(false);

  function generate(text: string) {
    if (!text.trim()) return;
    const { recipe, matchedLabel } = promptToRecipe(text);
    setResult({ recipe, label: matchedLabel, bars: computeWaveform(recipe, text.toLowerCase()) });
    setPlaying(false);
  }

  function handlePlay() {
    if (!result) return;
    playNow(result.recipe);
    setPlaying(true);
    setTimeout(() => setPlaying(false), recipeDuration(result.recipe) * 1000);
  }

  async function handleDownload() {
    if (!result) return;
    setDownloading(true);
    try {
      const blob = await renderToWavBlob(result.recipe);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${prompt.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'generated-sound'}.wav`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 80, maxWidth: 720, margin: '0 auto' }}>
      <span className={styles.eyebrow}>Generate</span>
      <h1 className={styles.title}>Describe a sound. Get a real one.</h1>
      <p className={styles.sub}>
        Type what you're picturing — a mood, an action, a game moment — and we'll
        synthesize it live with oscillators and filtered noise. No sample library,
        no audio files, just math.
      </p>

      <form
        className={styles.form}
        onSubmit={(e) => { e.preventDefault(); generate(prompt); }}
      >
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g. “deep bass drop” or “retro coin pickup”"
          aria-label="Describe the sound you want"
        />
        <button type="submit">Generate</button>
      </form>

      <div className={styles.examples}>
        {EXAMPLES.map((ex) => (
          <button key={ex} type="button" onClick={() => { setPrompt(ex); generate(ex); }}>{ex}</button>
        ))}
      </div>

      {result && (
        <div className={styles.resultCard}>
          <span className={styles.matched}>Matched: {result.label}</span>
          <div className={styles.player}>
            <button className={styles.playBtn} onClick={handlePlay} aria-label="Play generated sound">
              {playing ? '❚❚' : '▶'}
            </button>
            <Waveform bars={result.bars} height={56} animated={playing} />
          </div>
          <div className={styles.actions}>
            <button className={styles.downloadBtn} onClick={handleDownload} disabled={downloading}>
              {downloading ? 'Rendering…' : 'Download .wav'}
            </button>
            <button className={styles.publishBtn} disabled title="Requires a creator account and backend connection">
              Publish to SoundBoard
            </button>
          </div>
          <p className={styles.hint}>
            Same prompt always regenerates the same sound — tweak your wording for a different result.
          </p>
        </div>
      )}
    </div>
  );
}
