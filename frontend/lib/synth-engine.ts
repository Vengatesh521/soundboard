/**
 * SoundBoard synthesis engine.
 *
 * Every sound on the site is generated live from oscillators and filtered
 * noise — the same technique as a hardware drum machine (e.g. an 808):
 * waveform + envelope + optional filter, no audio files involved.
 *
 * A "Recipe" is a small, serializable description of how to build a sound.
 * playRecipe() can render it into a live AudioContext (for playback) or an
 * OfflineAudioContext (for WAV export) — same code path either way.
 */

export type Recipe =
  | { kind: 'tone'; freq: number; freqEnd?: number; duration: number; wave: OscillatorType; gain: number }
  | { kind: 'noise'; duration: number; filterType: BiquadFilterType; filterFreq: number; filterFreqEnd?: number; q?: number; gain: number }
  | { kind: 'sequence'; notes: { freq: number; offset: number; duration: number; gain: number; wave: OscillatorType }[] }
  | { kind: 'clap'; bursts: number; spacing: number; filterFreq: number; burstDuration: number; gain: number }
  | { kind: 'kick'; freqStart: number; freqEnd: number; duration: number; gain: number }
  | { kind: 'pad'; freq: number; duration: number; wave: OscillatorType; gain: number; detune?: number };

let sharedCtx: AudioContext | null = null;

/** Lazily creates (or resumes) the single shared AudioContext used for playback. */
export function getAudioContext(): AudioContext {
  const AC = (window.AudioContext || (window as any).webkitAudioContext) as typeof AudioContext;
  if (!sharedCtx) sharedCtx = new AC();
  if (sharedCtx.state === 'suspended') sharedCtx.resume();
  return sharedCtx;
}

function noiseBuffer(ctx: BaseAudioContext, duration: number): AudioBuffer {
  const size = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

/** Total playback length of a recipe, in seconds. */
export function recipeDuration(recipe: Recipe): number {
  switch (recipe.kind) {
    case 'tone': return recipe.duration;
    case 'noise': return recipe.duration;
    case 'kick': return recipe.duration;
    case 'pad': return recipe.duration;
    case 'clap': return recipe.bursts * recipe.spacing + recipe.burstDuration;
    case 'sequence': return Math.max(...recipe.notes.map((n) => n.offset + n.duration));
  }
}

/**
 * Renders a recipe into the given audio graph starting at t0 (context time).
 * Works identically for a live AudioContext or an OfflineAudioContext.
 */
export function playRecipe(ctx: BaseAudioContext, dest: AudioNode, recipe: Recipe, t0: number = (ctx as any).currentTime ?? 0) {
  switch (recipe.kind) {
    case 'tone': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = recipe.wave;
      osc.frequency.setValueAtTime(recipe.freq, t0);
      if (recipe.freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(recipe.freqEnd, 1), t0 + recipe.duration);
      gain.gain.setValueAtTime(recipe.gain, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + recipe.duration);
      osc.connect(gain).connect(dest);
      osc.start(t0);
      osc.stop(t0 + recipe.duration);
      break;
    }
    case 'kick': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(recipe.freqStart, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(recipe.freqEnd, 1), t0 + recipe.duration);
      gain.gain.setValueAtTime(recipe.gain, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + recipe.duration);
      osc.connect(gain).connect(dest);
      osc.start(t0);
      osc.stop(t0 + recipe.duration);
      break;
    }
    case 'noise': {
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer(ctx, recipe.duration);
      const filter = ctx.createBiquadFilter();
      filter.type = recipe.filterType;
      filter.frequency.setValueAtTime(recipe.filterFreq, t0);
      if (recipe.filterFreqEnd) filter.frequency.exponentialRampToValueAtTime(Math.max(recipe.filterFreqEnd, 1), t0 + recipe.duration);
      if (recipe.q) filter.Q.value = recipe.q;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(recipe.gain, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + recipe.duration);
      noise.connect(filter).connect(gain).connect(dest);
      noise.start(t0);
      noise.stop(t0 + recipe.duration);
      break;
    }
    case 'clap': {
      for (let i = 0; i < recipe.bursts; i++) {
        const t = t0 + i * recipe.spacing;
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer(ctx, recipe.burstDuration);
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = recipe.filterFreq;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(recipe.gain, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + recipe.burstDuration);
        noise.connect(filter).connect(gain).connect(dest);
        noise.start(t);
        noise.stop(t + recipe.burstDuration);
      }
      break;
    }
    case 'sequence': {
      recipe.notes.forEach((n) => {
        const t = t0 + n.offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = n.wave;
        osc.frequency.setValueAtTime(n.freq, t);
        gain.gain.setValueAtTime(n.gain, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + n.duration);
        osc.connect(gain).connect(dest);
        osc.start(t);
        osc.stop(t + n.duration);
      });
      break;
    }
    case 'pad': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = recipe.wave;
      osc.frequency.setValueAtTime(recipe.freq, t0);
      if (recipe.detune) osc.detune.setValueAtTime(recipe.detune, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(recipe.gain, t0 + recipe.duration * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + recipe.duration);
      osc.connect(gain).connect(dest);
      osc.start(t0);
      osc.stop(t0 + recipe.duration);
      break;
    }
  }
}

/** Plays a recipe immediately through the shared live AudioContext. */
export function playNow(recipe: Recipe) {
  const ctx = getAudioContext();
  playRecipe(ctx, ctx.destination, recipe, ctx.currentTime);
}

/** Renders a recipe offline and returns it as a downloadable WAV Blob. */
export async function renderToWavBlob(recipe: Recipe): Promise<Blob> {
  const duration = recipeDuration(recipe) + 0.1;
  const sampleRate = 44100;
  const OfflineCtx = (window.OfflineAudioContext || (window as any).webkitOfflineAudioContext) as typeof OfflineAudioContext;
  const offline = new OfflineCtx(1, Math.ceil(sampleRate * duration), sampleRate);
  playRecipe(offline, offline.destination, recipe, 0);
  const rendered = await offline.startRendering();
  return audioBufferToWav(rendered);
}

/** Minimal PCM16 WAV encoder — no external library needed. */
function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = 1;
  const sampleRate = buffer.sampleRate;
  const data = buffer.getChannelData(0);
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = data.length * bytesPerSample;

  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  function writeString(offset: number, str: string) {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  }

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < data.length; i++) {
    const s = Math.max(-1, Math.min(1, data[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

/** Deterministic pseudo-random generator (mulberry32) — same seed always gives the same sequence. */
export function seededRandom(seed: number): () => number {
  let a = seed;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return h;
}

/** Derives waveform bar heights directly from a recipe's own envelope shape —
 *  not arbitrary randomness, so the visual actually reflects the sound. */
export function computeWaveform(recipe: Recipe, seedKey: string, barCount?: number): number[] {
  const rand = seededRandom(hashString(seedKey));
  const duration = recipeDuration(recipe);
  const bars = barCount ?? Math.max(24, Math.min(80, Math.round(duration * 26)));
  const out: number[] = [];

  for (let i = 0; i < bars; i++) {
    const t = i / bars;
    let env: number;
    switch (recipe.kind) {
      case 'kick':
      case 'tone':
        env = Math.exp(-t * 5.5);
        break;
      case 'noise':
        env = Math.exp(-t * 4) * (0.55 + 0.45 * rand());
        break;
      case 'clap':
        env = (Math.sin(t * Math.PI * recipe.bursts * 2) + 1) / 2 * Math.exp(-t * 1.8);
        break;
      case 'sequence':
        env = 0.5 + 0.5 * Math.sin(t * Math.PI * recipe.notes.length * 1.5);
        break;
      case 'pad':
        env = 0.35 + 0.35 * Math.sin(t * Math.PI * 2) + 0.2;
        break;
      default:
        env = 0.5;
    }
    const jitter = 0.85 + rand() * 0.3;
    out.push(Math.min(1, Math.max(0.08, env * jitter)));
  }
  return out;
}
