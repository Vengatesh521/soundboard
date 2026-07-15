import { Recipe, hashString, seededRandom } from './synth-engine';

interface KeywordMatch {
  keywords: string[];
  build: (rand: () => number) => Recipe;
  label: string;
}

const matchers: KeywordMatch[] = [
  {
    keywords: ['kick', 'boom', 'bass drop', 'thud', 'punch'],
    label: 'Deep kick / boom',
    build: (r) => ({ kind: 'kick', freqStart: 90 + r() * 80, freqEnd: 25 + r() * 20, duration: 0.3 + r() * 0.4, gain: 0.85 })
  },
  {
    keywords: ['snare', 'clap', 'crack'],
    label: 'Snare / clap',
    build: (r) => ({ kind: 'noise', duration: 0.12 + r() * 0.15, filterType: 'highpass', filterFreq: 900 + r() * 1200, gain: 0.5 })
  },
  {
    keywords: ['hihat', 'hi-hat', 'hat', 'tick', 'tap'],
    label: 'Hi-hat / tick',
    build: (r) => ({ kind: 'noise', duration: 0.03 + r() * 0.06, filterType: 'highpass', filterFreq: 6000 + r() * 3000, gain: 0.28 })
  },
  {
    keywords: ['laser', 'zap', 'pew', 'sci-fi', 'scifi', 'space gun'],
    label: 'Laser zap',
    build: (r) => ({ kind: 'tone', freq: 1400 + r() * 800, freqEnd: 150 + r() * 100, duration: 0.15 + r() * 0.15, wave: 'sawtooth', gain: 0.28 })
  },
  {
    keywords: ['airhorn', 'horn', 'honk'],
    label: 'Airhorn',
    build: (r) => ({ kind: 'tone', freq: 400 + r() * 60, duration: 0.5 + r() * 0.4, wave: 'sawtooth', gain: 0.3 })
  },
  {
    keywords: ['trombone', 'sad', 'fail', 'womp'],
    label: 'Sad trombone',
    build: (r) => ({
      kind: 'sequence',
      notes: [330, 311, 293, 262].map((f, n) => ({ freq: f - r() * 8, offset: n * (0.24 + r() * 0.08), duration: 0.3, gain: 0.22, wave: 'sawtooth' as OscillatorType }))
    })
  },
  {
    keywords: ['coin', 'points', 'score', 'pickup', 'mario'],
    label: 'Retro coin pickup',
    build: (r) => ({
      kind: 'sequence',
      notes: [{ freq: 880 + r() * 100, offset: 0, duration: 0.1, gain: 0.2, wave: 'square' }, { freq: 1300 + r() * 150, offset: 0.08, duration: 0.15, gain: 0.18, wave: 'square' }]
    })
  },
  {
    keywords: ['level up', 'levelup', 'achievement', 'win', 'success', 'victory'],
    label: 'Level up fanfare',
    build: (r) => ({
      kind: 'sequence',
      notes: [0, 4, 7, 12].map((n, k) => ({ freq: 500 * Math.pow(2, n / 12) + r() * 20, offset: k * 0.09, duration: 0.15, gain: 0.18, wave: 'square' as OscillatorType }))
    })
  },
  {
    keywords: ['error', 'wrong', 'buzzer', 'fail sound', 'incorrect'],
    label: 'Wrong / error buzz',
    build: (r) => ({ kind: 'tone', freq: 90 + r() * 40, duration: 0.4 + r() * 0.3, wave: 'sawtooth', gain: 0.3 })
  },
  {
    keywords: ['click', 'button', 'ui', 'select', 'tap sound'],
    label: 'UI click',
    build: (r) => ({ kind: 'tone', freq: 650 + r() * 200, freqEnd: 850 + r() * 200, duration: 0.05 + r() * 0.03, wave: 'sine', gain: 0.3 })
  },
  {
    keywords: ['notification', 'ping', 'alert', 'message', 'chime'],
    label: 'Notification ping',
    build: (r) => ({
      kind: 'sequence',
      notes: [{ freq: 700 + r() * 150, offset: 0, duration: 0.14, gain: 0.25, wave: 'sine' }, { freq: 950 + r() * 150, offset: 0.12, duration: 0.18, gain: 0.22, wave: 'sine' }]
    })
  },
  {
    keywords: ['boing', 'bounce', 'spring', 'cartoon jump'],
    label: 'Cartoon boing',
    build: (r) => ({ kind: 'tone', freq: 140 + r() * 60, freqEnd: 600 + r() * 200, duration: 0.25 + r() * 0.15, wave: 'sine', gain: 0.3 })
  },
  {
    keywords: ['quack', 'duck'],
    label: 'Duck quack',
    build: (r) => ({ kind: 'tone', freq: 280 + r() * 60, freqEnd: 160 + r() * 40, duration: 0.12 + r() * 0.05, wave: 'sawtooth', gain: 0.25 })
  },
  {
    keywords: ['robot', 'droid', 'beep boop'],
    label: 'Robot voice blip',
    build: (r) => ({
      kind: 'sequence',
      notes: Array.from({ length: 5 + Math.floor(r() * 3) }, (_, n) => ({ freq: 250 + r() * 500, offset: n * 0.06, duration: 0.05, gain: 0.16, wave: 'square' as OscillatorType }))
    })
  },
  {
    keywords: ['wind', 'nature', 'breeze', 'storm'],
    label: 'Wind / nature texture',
    build: (r) => ({ kind: 'noise', duration: 2.5 + r() * 2, filterType: 'lowpass', filterFreq: 400 + r() * 500, gain: 0.2 })
  },
  {
    keywords: ['rain'],
    label: 'Rain texture',
    build: (r) => ({ kind: 'noise', duration: 3 + r() * 2, filterType: 'highpass', filterFreq: 2000 + r() * 1500, gain: 0.15 })
  },
  {
    keywords: ['horror', 'scary', 'creepy', 'dread', 'tense'],
    label: 'Horror drone',
    build: (r) => ({ kind: 'pad', freq: 50 + r() * 30, duration: 3 + r() * 2, wave: 'sawtooth', gain: 0.18 })
  },
  {
    keywords: ['riser', 'tension build', 'whoosh up'],
    label: 'Cinematic riser',
    build: (r) => ({ kind: 'noise', duration: 2 + r() * 1.5, filterType: 'bandpass', filterFreq: 250 + r() * 300, filterFreqEnd: 3500 + r() * 1000, q: 5, gain: 0.2 })
  },
  {
    keywords: ['whoosh', 'swoosh', 'transition'],
    label: 'Whoosh transition',
    build: (r) => ({ kind: 'noise', duration: 0.4 + r() * 0.4, filterType: 'bandpass', filterFreq: 700 + r() * 500, filterFreqEnd: 150, gain: 0.24 })
  },
  {
    keywords: ['bell', 'chime instrument', 'anime chime'],
    label: 'Bell chime',
    build: (r) => ({ kind: 'tone', freq: 700 + r() * 700, duration: 1 + r() * 0.8, wave: 'sine', gain: 0.2 })
  },
  {
    keywords: ['piano', 'guitar', 'note', 'instrument'],
    label: 'Instrument note',
    build: (r) => ({ kind: 'pad', freq: 220 + r() * 400, duration: 1 + r() * 0.8, wave: 'triangle', gain: 0.22 })
  },
  {
    keywords: ['engine', 'car', 'vehicle', 'motor'],
    label: 'Engine rumble',
    build: (r) => ({ kind: 'noise', duration: 0.8 + r() * 0.6, filterType: 'lowpass', filterFreq: 200 + r() * 200, gain: 0.35 })
  },
  {
    keywords: ['bark', 'animal', 'growl'],
    label: 'Animal sound',
    build: (r) => ({ kind: 'tone', freq: 200 + r() * 200, freqEnd: 100 + r() * 80, duration: 0.15 + r() * 0.1, wave: 'sawtooth', gain: 0.3 })
  }
];

const fallback: KeywordMatch = {
  keywords: [],
  label: 'Generic synth blip',
  build: (r) => ({ kind: 'tone', freq: 300 + r() * 900, freqEnd: 200 + r() * 700, duration: 0.15 + r() * 0.4, wave: (['sine', 'square', 'sawtooth', 'triangle'] as OscillatorType[])[Math.floor(r() * 4)], gain: 0.28 })
};

/** Turns free text into a deterministic Recipe. Same prompt always yields the
 *  same sound; different prompts (even similar ones) yield different results. */
export function promptToRecipe(prompt: string): { recipe: Recipe; matchedLabel: string } {
  const lower = prompt.toLowerCase();
  const rand = seededRandom(hashString(lower));

  const hit = matchers.find((m) => m.keywords.some((k) => lower.includes(k)));
  const chosen = hit ?? fallback;

  return { recipe: chosen.build(rand), matchedLabel: chosen.label };
}
