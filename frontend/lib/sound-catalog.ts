/**
 * Procedurally generates the entire sound catalog. Every entry has a Recipe
 * (see synth-engine.ts) that produces real, audible audio when played — no
 * audio files anywhere. Variation between "same family" sounds (e.g. 24 kicks)
 * comes from formulas over the index, not randomness, so the catalog is
 * identical on every build.
 */

import { Recipe, computeWaveform, recipeDuration } from './synth-engine';
import { Category, Creator, Sound } from './mock-data-types';

const creators: Creator[] = [
  { id: 'c1', name: 'Reo Tanaka', handle: '@reo', avatarUrl: '', verified: true, followers: 12400 },
  { id: 'c2', name: 'Nina Cole', handle: '@ninacole', avatarUrl: '', verified: true, followers: 8100 },
  { id: 'c3', name: 'Deshawn Blake', handle: '@meme.foundry', avatarUrl: '', verified: false, followers: 3200 },
  { id: 'c4', name: 'Priya Raman', handle: '@priyabeats', avatarUrl: '', verified: true, followers: 21000 },
  { id: 'c5', name: 'Yusuf Demir', handle: '@yusufsound', avatarUrl: '', verified: false, followers: 1900 },
  { id: 'c6', name: 'Elena Marsh', handle: '@elenamakes', avatarUrl: '', verified: true, followers: 15300 }
];

export { creators };

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

// deterministic stat generator — same formula every build, no Math.random()
function statFor(seed: number, min: number, max: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  const frac = x - Math.floor(x);
  return Math.round(min + frac * (max - min));
}

let idCounter = 0;
function nextId() {
  idCounter += 1;
  return `snd${idCounter}`;
}

interface Variant {
  name: string;
  recipe: Recipe;
  tags: string[];
  price?: number;
}

function buildSounds(category: Category, variants: Variant[]): Sound[] {
  return variants.map((v, i) => {
    const id = nextId();
    const seed = idCounter * 7.13;
    const duration = recipeDuration(v.recipe);
    const creator = creators[idCounter % creators.length];
    // This project runs free-only — every sound is a free download, no exceptions.
    const price = 0;

    return {
      id,
      title: v.name,
      slug: slugify(`${v.name}-${id}`),
      creator,
      category,
      tags: v.tags,
      price,
      durationSeconds: duration,
      fileFormat: idCounter % 3 === 0 ? 'wav' : 'mp3',
      fileSizeKb: Math.round(duration * (idCounter % 2 === 0 ? 172 : 96)),
      downloads: statFor(seed, 40, 92000),
      views: statFor(seed + 1, 200, 210000),
      likes: statFor(seed + 2, 5, 6200),
      rating: Number((3.9 + (statFor(seed + 3, 0, 11) / 10)).toFixed(1)),
      waveform: computeWaveform(v.recipe, id),
      createdAt: new Date(2026, (idCounter % 12), 1 + (idCounter % 27)).toISOString().slice(0, 10),
      recipe: v.recipe
    } as Sound;
  });
}

// ---------- Drum Samples ----------
const drumSamples: Variant[] = [];
['Deep', 'Punchy', 'Tight', 'Boomy', 'Sub', 'Snappy', 'Vintage', 'Cracked'].forEach((adj, i) => {
  drumSamples.push({ name: `${adj} Kick`, tags: ['kick', 'drum', adj.toLowerCase()], recipe: { kind: 'kick', freqStart: 130 + i * 6, freqEnd: 35 + i, duration: 0.16 + i * 0.01, gain: 0.85 } });
});
['Crisp', 'Fat', 'Ringy', 'Muted', 'Bright', 'Dry', 'Roomy', 'Slap'].forEach((adj, i) => {
  drumSamples.push({ name: `${adj} Snare`, tags: ['snare', 'drum', adj.toLowerCase()], recipe: { kind: 'noise', duration: 0.16 + i * 0.01, filterType: 'highpass', filterFreq: 900 + i * 90, gain: 0.5 } });
});
['Closed', 'Open', 'Tight', 'Loose', 'Metallic', 'Soft'].forEach((adj, i) => {
  drumSamples.push({ name: `${adj} Hi-hat`, tags: ['hihat', 'drum', adj.toLowerCase()], recipe: { kind: 'noise', duration: 0.04 + i * 0.03, filterType: 'highpass', filterFreq: 6500 + i * 300, gain: 0.28 } });
});
['Low', 'High', 'Round', 'Sharp'].forEach((adj, i) => {
  drumSamples.push({ name: `${adj} Tom`, tags: ['tom', 'drum', adj.toLowerCase()], recipe: { kind: 'kick', freqStart: 180 + i * 40, freqEnd: 70 + i * 10, duration: 0.3 + i * 0.02, gain: 0.6 } });
});
['Splash', 'Crash', 'Ride', 'China'].forEach((adj, i) => {
  drumSamples.push({ name: `${adj} Cymbal`, tags: ['cymbal', 'drum', adj.toLowerCase()], recipe: { kind: 'noise', duration: 0.6 + i * 0.15, filterType: 'highpass', filterFreq: 4800 + i * 400, gain: 0.22 } });
});
['Wood', 'Rim', 'Clap Layer'].forEach((adj, i) => {
  drumSamples.push({ name: `${adj} Percussion`, tags: ['perc', 'drum'], recipe: { kind: 'noise', duration: 0.05 + i * 0.02, filterType: 'bandpass', filterFreq: 2000 + i * 500, q: 3, gain: 0.4 } });
});

// ---------- UI Sounds ----------
const uiSounds: Variant[] = [];
['Click', 'Tap', 'Select', 'Toggle', 'Confirm', 'Cancel', 'Pop', 'Snap'].forEach((label, i) => {
  uiSounds.push({ name: `UI ${label}`, tags: ['ui', label.toLowerCase()], recipe: { kind: 'tone', freq: 700 + i * 60, freqEnd: 900 + i * 60, duration: 0.05 + i * 0.005, wave: 'sine', gain: 0.3 } });
});
['Swipe', 'Slide', 'Drag', 'Drop'].forEach((label, i) => {
  uiSounds.push({ name: `UI ${label}`, tags: ['ui', label.toLowerCase()], recipe: { kind: 'tone', freq: 500 + i * 40, freqEnd: 200, duration: 0.12 + i * 0.02, wave: 'triangle', gain: 0.25 } });
});
['Error', 'Success', 'Warning', 'Info'].forEach((label, i) => {
  uiSounds.push({ name: `UI ${label} Tone`, tags: ['ui', label.toLowerCase()], recipe: { kind: 'sequence', notes: [{ freq: 500 + i * 90, offset: 0, duration: 0.08, gain: 0.3, wave: 'sine' }, { freq: 400 + i * 140, offset: 0.09, duration: 0.1, gain: 0.28, wave: 'sine' }] } });
});
for (let i = 0; i < 8; i++) {
  uiSounds.push({ name: `Menu Blip ${i + 1}`, tags: ['ui', 'menu'], recipe: { kind: 'tone', freq: 620 + i * 45, duration: 0.06, wave: 'square', gain: 0.18 } });
}

// ---------- Notification ----------
const notification: Variant[] = [];
for (let i = 0; i < 12; i++) {
  notification.push({
    name: `Notification Chime ${i + 1}`,
    tags: ['notification', 'chime'],
    recipe: { kind: 'sequence', notes: [{ freq: 700 + i * 30, offset: 0, duration: 0.14, gain: 0.25, wave: 'sine' }, { freq: 950 + i * 30, offset: 0.12, duration: 0.18, gain: 0.22, wave: 'sine' }] }
  });
}
['Soft Ping', 'Sharp Ping', 'Double Ping', 'Long Ping', 'Bell Ping', 'Mail Ping', 'Message Ping', 'Alert Ping'].forEach((label, i) => {
  notification.push({ name: label, tags: ['notification'], recipe: { kind: 'tone', freq: 880 + i * 40, duration: 0.2 + i * 0.02, wave: 'sine', gain: 0.3 } });
});

// ---------- Button Clicks ----------
const buttonClicks: Variant[] = [];
for (let i = 0; i < 20; i++) {
  buttonClicks.push({
    name: `Button Click ${i + 1}`,
    tags: ['button', 'click'],
    recipe: { kind: 'noise', duration: 0.02 + (i % 5) * 0.005, filterType: 'bandpass', filterFreq: 1400 + i * 70, q: 4, gain: 0.35 }
  });
}

// ---------- Keyboard ----------
const keyboard: Variant[] = [];
['Mechanical', 'Membrane', 'Laptop', 'Typewriter'].forEach((type, t) => {
  for (let i = 0; i < 6; i++) {
    keyboard.push({ name: `${type} Key Tap ${i + 1}`, tags: ['keyboard', type.toLowerCase()], recipe: { kind: 'noise', duration: 0.03 + i * 0.004, filterType: 'bandpass', filterFreq: 1800 + t * 400 + i * 60, q: 5, gain: 0.3 } });
  }
});

// ---------- Game Sounds ----------
const gameSounds: Variant[] = [];
for (let i = 0; i < 10; i++) {
  gameSounds.push({ name: `Retro Coin ${i + 1}`, tags: ['game', 'coin', 'retro'], recipe: { kind: 'sequence', notes: [{ freq: 900 + i * 20, offset: 0, duration: 0.1, gain: 0.2, wave: 'square' }, { freq: 1300 + i * 20, offset: 0.08, duration: 0.14, gain: 0.18, wave: 'square' }] } });
}
for (let i = 0; i < 8; i++) {
  gameSounds.push({ name: `Jump ${i + 1}`, tags: ['game', 'jump'], recipe: { kind: 'tone', freq: 300 + i * 20, freqEnd: 700 + i * 30, duration: 0.15, wave: 'square', gain: 0.22 } });
}
for (let i = 0; i < 8; i++) {
  gameSounds.push({
    name: `Level Up ${i + 1}`,
    tags: ['game', 'levelup'],
    recipe: { kind: 'sequence', notes: [0, 1, 2, 3].map((n) => ({ freq: 520 * Math.pow(1.26, n + i * 0.3), offset: n * 0.09, duration: 0.15, gain: 0.18, wave: 'square' as OscillatorType })) }
  });
}
for (let i = 0; i < 6; i++) {
  gameSounds.push({ name: `Power Up ${i + 1}`, tags: ['game', 'powerup'], recipe: { kind: 'tone', freq: 200 + i * 40, freqEnd: 1200 + i * 60, duration: 0.3, wave: 'sawtooth', gain: 0.2 } });
}

// ---------- Meme ----------
const meme: Variant[] = [];
for (let i = 0; i < 10; i++) {
  meme.push({ name: `Airhorn ${i + 1}`, tags: ['meme', 'airhorn'], recipe: { kind: 'tone', freq: 420 + i * 8, duration: 0.5 + i * 0.05, wave: 'sawtooth', gain: 0.28 } });
}
for (let i = 0; i < 8; i++) {
  meme.push({
    name: `Sad Trombone ${i + 1}`,
    tags: ['meme', 'trombone', 'fail'],
    recipe: { kind: 'sequence', notes: [330, 311, 293, 262].map((f, n) => ({ freq: f - i * 3, offset: n * 0.28, duration: 0.3, gain: 0.22, wave: 'sawtooth' as OscillatorType })) }
  });
}
for (let i = 0; i < 10; i++) {
  meme.push({ name: `Vine Boom ${i + 1}`, tags: ['meme', 'boom'], recipe: { kind: 'kick', freqStart: 95 - i * 2, freqEnd: 28, duration: 0.5 + i * 0.03, gain: 0.9 } });
}
for (let i = 0; i < 8; i++) {
  meme.push({ name: `Duck Quack ${i + 1}`, tags: ['meme', 'quack', 'animal'], recipe: { kind: 'tone', freq: 300 + i * 10, freqEnd: 170, duration: 0.13, wave: 'sawtooth', gain: 0.25 } });
}
for (let i = 0; i < 6; i++) {
  meme.push({ name: `Wrong Answer Buzz ${i + 1}`, tags: ['meme', 'buzzer', 'wrong'], recipe: { kind: 'tone', freq: 100 + i * 6, duration: 0.5 + i * 0.05, wave: 'sawtooth', gain: 0.3 } });
}

// ---------- Funny ----------
const funny: Variant[] = [];
for (let i = 0; i < 10; i++) {
  funny.push({ name: `Boing ${i + 1}`, tags: ['funny', 'boing', 'cartoon'], recipe: { kind: 'tone', freq: 150 + i * 12, freqEnd: 650 + i * 20, duration: 0.28, wave: 'sine', gain: 0.3 } });
}
for (let i = 0; i < 8; i++) {
  funny.push({
    name: `Robot Chirp ${i + 1}`,
    tags: ['funny', 'robot', 'chirp'],
    recipe: { kind: 'sequence', notes: Array.from({ length: 5 }, (_, n) => ({ freq: 300 + ((n * 53 + i * 31) % 400), offset: n * 0.055, duration: 0.05, gain: 0.15, wave: 'square' as OscillatorType })) }
  });
}
for (let i = 0; i < 8; i++) {
  funny.push({ name: `Hiccup ${i + 1}`, tags: ['funny', 'hiccup'], recipe: { kind: 'tone', freq: 250 + i * 15, freqEnd: 500, duration: 0.1, wave: 'triangle', gain: 0.25 } });
}

// ---------- Ambient ----------
const ambient: Variant[] = [];
['Room Tone', 'Drone', 'Hum', 'Static Wash', 'Air', 'Hall'].forEach((label, i) => {
  ambient.push({ name: `${label} ${i + 1}`, tags: ['ambient', label.toLowerCase()], recipe: { kind: 'noise', duration: 4 + i * 0.6, filterType: 'lowpass', filterFreq: 900 - i * 60, gain: 0.14 } });
});
for (let i = 0; i < 10; i++) {
  ambient.push({ name: `Ambient Pad ${i + 1}`, tags: ['ambient', 'pad'], recipe: { kind: 'pad', freq: 110 + i * 8, duration: 5 + i * 0.4, wave: 'sine', gain: 0.16, detune: i * 3 } });
}

// ---------- Nature ----------
const nature: Variant[] = [];
['Wind', 'Rain', 'Ocean Waves', 'Stream', 'Leaves Rustling', 'Distant Thunder'].forEach((label, i) => {
  nature.push({ name: label, tags: ['nature', label.toLowerCase().split(' ')[0]], recipe: { kind: 'noise', duration: 4 + i * 0.5, filterType: 'lowpass', filterFreq: 600 + i * 150, gain: 0.18 } });
}
);
for (let i = 0; i < 12; i++) {
  nature.push({ name: `Wind Gust ${i + 1}`, tags: ['nature', 'wind'], recipe: { kind: 'noise', duration: 1.2 + i * 0.15, filterType: 'lowpass', filterFreq: 500 + i * 60, filterFreqEnd: 200, gain: 0.2 } });
}

// ---------- Horror ----------
const horror: Variant[] = [];
for (let i = 0; i < 10; i++) {
  horror.push({ name: `Horror Drone ${i + 1}`, tags: ['horror', 'drone'], recipe: { kind: 'pad', freq: 55 + i * 3, duration: 4 + i * 0.3, wave: 'sawtooth', gain: 0.16 } });
}
for (let i = 0; i < 8; i++) {
  horror.push({ name: `Dread Riser ${i + 1}`, tags: ['horror', 'riser'], recipe: { kind: 'noise', duration: 2 + i * 0.2, filterType: 'bandpass', filterFreq: 300 + i * 20, filterFreqEnd: 3000 + i * 100, q: 6, gain: 0.18 } });
}
for (let i = 0; i < 6; i++) {
  horror.push({ name: `Jump Scare Hit ${i + 1}`, tags: ['horror', 'hit'], recipe: { kind: 'kick', freqStart: 200 + i * 10, freqEnd: 30, duration: 0.4, gain: 0.9 } });
}

// ---------- Anime ----------
const anime: Variant[] = [];
for (let i = 0; i < 12; i++) {
  anime.push({
    name: `Anime Sting ${i + 1}`,
    tags: ['anime', 'sting'],
    recipe: { kind: 'sequence', notes: [0, 2, 4, 7].map((n) => ({ freq: 440 * Math.pow(2, (n + i) / 12), offset: n * 0.03, duration: 0.2, gain: 0.18, wave: 'triangle' as OscillatorType })) }
  });
}
for (let i = 0; i < 10; i++) {
  anime.push({ name: `Anime Chime ${i + 1}`, tags: ['anime', 'chime'], recipe: { kind: 'tone', freq: 1046 + i * 40, duration: 0.6, wave: 'sine', gain: 0.2 } });
}

// ---------- Cartoon ----------
const cartoon: Variant[] = [];
for (let i = 0; i < 10; i++) {
  cartoon.push({ name: `Cartoon Boing ${i + 1}`, tags: ['cartoon', 'boing'], recipe: { kind: 'tone', freq: 180 + i * 14, freqEnd: 720 + i * 20, duration: 0.3, wave: 'sine', gain: 0.3 } });
}
for (let i = 0; i < 10; i++) {
  cartoon.push({
    name: `Cartoon Slide Whistle ${i + 1}`,
    tags: ['cartoon', 'whistle'],
    recipe: { kind: 'tone', freq: 300 + i * 20, freqEnd: 1500 - i * 30, duration: 0.4, wave: 'sine', gain: 0.22 }
  });
}

// ---------- Animals ----------
const animals: Variant[] = [];
['Dog Bark', 'Cat Meow', 'Bird Chirp', 'Cow Moo', 'Duck Quack', 'Owl Hoot', 'Frog Croak', 'Rooster Crow'].forEach((label, i) => {
  for (let v = 0; v < 3; v++) {
    animals.push({ name: `${label} ${v + 1}`, tags: ['animal', label.toLowerCase().split(' ')[0]], recipe: { kind: 'tone', freq: 200 + i * 30 + v * 10, freqEnd: 120 + i * 20, duration: 0.15 + v * 0.03, wave: i % 2 === 0 ? 'sawtooth' : 'triangle', gain: 0.28 } });
  }
});

// ---------- Vehicles ----------
const vehicles: Variant[] = [];
['Car Engine', 'Motorcycle', 'Truck Horn', 'Car Horn', 'Tire Screech', 'Engine Rev'].forEach((label, i) => {
  for (let v = 0; v < 4; v++) {
    vehicles.push({ name: `${label} ${v + 1}`, tags: ['vehicle', label.toLowerCase().split(' ')[0]], recipe: { kind: 'noise', duration: 0.6 + v * 0.2, filterType: 'lowpass', filterFreq: 250 + i * 40 + v * 20, gain: 0.35 } });
  }
});

// ---------- Music Loops ----------
const musicLoops: Variant[] = [];
for (let i = 0; i < 12; i++) {
  musicLoops.push({
    name: `Arp Loop ${i + 1}`,
    tags: ['loop', 'arp'],
    recipe: { kind: 'sequence', notes: [0, 4, 7, 12].map((n) => ({ freq: (220 + i * 6) * Math.pow(2, n / 12), offset: n * 0.025, duration: 0.18, gain: 0.2, wave: 'triangle' as OscillatorType })) }
  });
}
for (let i = 0; i < 12; i++) {
  musicLoops.push({
    name: `Bass Pulse Loop ${i + 1}`,
    tags: ['loop', 'bass'],
    recipe: { kind: 'sequence', notes: [0, 0, 3, 0].map((n, k) => ({ freq: 82 + i * 2 + n * 4, offset: k * 0.15, duration: 0.13, gain: 0.3, wave: 'sine' as OscillatorType })) }
  });
}
for (let i = 0; i < 8; i++) {
  musicLoops.push({ name: `Lo-fi Chord Loop ${i + 1}`, tags: ['loop', 'chord', 'lofi'], recipe: { kind: 'pad', freq: 196 + i * 6, duration: 3 + i * 0.2, wave: 'triangle', gain: 0.18, detune: i * 2 } });
}

// ---------- Cinematic ----------
const cinematic: Variant[] = [];
for (let i = 0; i < 10; i++) {
  cinematic.push({ name: `Cinematic Impact ${i + 1}`, tags: ['cinematic', 'impact'], recipe: { kind: 'kick', freqStart: 150 + i * 5, freqEnd: 25, duration: 0.9 + i * 0.05, gain: 0.9 } });
}
for (let i = 0; i < 10; i++) {
  cinematic.push({ name: `Cinematic Riser ${i + 1}`, tags: ['cinematic', 'riser'], recipe: { kind: 'noise', duration: 2.5 + i * 0.2, filterType: 'bandpass', filterFreq: 200 + i * 15, filterFreqEnd: 4000, q: 4, gain: 0.2 } });
}
for (let i = 0; i < 6; i++) {
  cinematic.push({ name: `Cinematic Braam ${i + 1}`, tags: ['cinematic', 'braam'], recipe: { kind: 'pad', freq: 65 + i * 4, duration: 2 + i * 0.2, wave: 'sawtooth', gain: 0.3 } });
}

// ---------- Sci-Fi ----------
const sciFi: Variant[] = [];
for (let i = 0; i < 14; i++) {
  sciFi.push({ name: `Laser Zap ${i + 1}`, tags: ['sci-fi', 'laser'], recipe: { kind: 'tone', freq: 1800 - i * 40, freqEnd: 200, duration: 0.2, wave: 'sawtooth', gain: 0.25 } });
}
for (let i = 0; i < 10; i++) {
  sciFi.push({ name: `Sci-Fi Beep ${i + 1}`, tags: ['sci-fi', 'beep'], recipe: { kind: 'tone', freq: 500 + i * 60, duration: 0.1, wave: 'square', gain: 0.2 } });
}

// ---------- Electronic ----------
const electronic: Variant[] = [];
for (let i = 0; i < 12; i++) {
  electronic.push({ name: `Synth Stab ${i + 1}`, tags: ['electronic', 'stab'], recipe: { kind: 'sequence', notes: [220, 277, 330].map((f, n) => ({ freq: f + i * 4, offset: 0, duration: 0.25, gain: 0.14, wave: 'sawtooth' as OscillatorType })) } });
}
for (let i = 0; i < 10; i++) {
  electronic.push({ name: `Bleep ${i + 1}`, tags: ['electronic', 'bleep'], recipe: { kind: 'tone', freq: 660 + i * 50, duration: 0.08, wave: 'square', gain: 0.22 } });
}

// ---------- Voice Effects ----------
const voiceEffects: Variant[] = [];
for (let i = 0; i < 10; i++) {
  voiceEffects.push({
    name: `Robot Voice Blip ${i + 1}`,
    tags: ['voice', 'robot'],
    recipe: { kind: 'sequence', notes: Array.from({ length: 6 }, (_, n) => ({ freq: 250 + ((n * 61 + i * 40) % 400), offset: n * 0.05, duration: 0.045, gain: 0.16, wave: 'square' as OscillatorType })) }
  });
}
for (let i = 0; i < 8; i++) {
  voiceEffects.push({ name: `"Huh?" Tone ${i + 1}`, tags: ['voice', 'huh'], recipe: { kind: 'tone', freq: 180 + i * 8, freqEnd: 260 + i * 8, duration: 0.18, wave: 'triangle', gain: 0.25 } });
}
for (let i = 0; i < 6; i++) {
  voiceEffects.push({ name: `"Uh Oh" Tone ${i + 1}`, tags: ['voice', 'uh-oh'], recipe: { kind: 'sequence', notes: [{ freq: 400 - i * 5, offset: 0, duration: 0.16, gain: 0.2, wave: 'triangle' }, { freq: 300 - i * 5, offset: 0.18, duration: 0.16, gain: 0.2, wave: 'triangle' }] } });
}

// ---------- Podcast ----------
const podcast: Variant[] = [];
for (let i = 0; i < 10; i++) {
  podcast.push({ name: `Podcast Stinger ${i + 1}`, tags: ['podcast', 'stinger'], recipe: { kind: 'sequence', notes: [0, 4, 7].map((n) => ({ freq: 392 * Math.pow(2, (n + i) / 12), offset: n * 0.04, duration: 0.35, gain: 0.18, wave: 'sine' as OscillatorType })) } });
}
for (let i = 0; i < 8; i++) {
  podcast.push({ name: `Transition Whoosh ${i + 1}`, tags: ['podcast', 'whoosh'], recipe: { kind: 'noise', duration: 0.5 + i * 0.06, filterType: 'bandpass', filterFreq: 800 + i * 60, filterFreqEnd: 200, gain: 0.22 } });
}

// ---------- Instrument Samples ----------
const instrumentSamples: Variant[] = [];
for (let i = 0; i < 12; i++) {
  instrumentSamples.push({ name: `Piano Note ${i + 1}`, tags: ['instrument', 'piano'], recipe: { kind: 'pad', freq: 261.63 * Math.pow(2, i / 12), duration: 1.2, wave: 'triangle', gain: 0.22 } });
}
for (let i = 0; i < 10; i++) {
  instrumentSamples.push({ name: `Guitar Pluck ${i + 1}`, tags: ['instrument', 'guitar'], recipe: { kind: 'tone', freq: 196 * Math.pow(2, i / 12), duration: 0.7, wave: 'sawtooth', gain: 0.18 } });
}
for (let i = 0; i < 8; i++) {
  instrumentSamples.push({ name: `Bell Chime ${i + 1}`, tags: ['instrument', 'bell'], recipe: { kind: 'tone', freq: 880 * Math.pow(2, i / 12), duration: 1.5, wave: 'sine', gain: 0.2 } });
}

const catalogByCategory: [Category, Variant[]][] = [
  ['Drum Samples', drumSamples],
  ['UI Sounds', uiSounds],
  ['Notification', notification],
  ['Button Clicks', buttonClicks],
  ['Keyboard', keyboard],
  ['Game Sounds', gameSounds],
  ['Meme', meme],
  ['Funny', funny],
  ['Ambient', ambient],
  ['Nature', nature],
  ['Horror', horror],
  ['Anime', anime],
  ['Cartoon', cartoon],
  ['Animals', animals],
  ['Vehicles', vehicles],
  ['Music Loops', musicLoops],
  ['Cinematic', cinematic],
  ['Sci-Fi', sciFi],
  ['Electronic', electronic],
  ['Voice Effects', voiceEffects],
  ['Podcast', podcast],
  ['Instrument Samples', instrumentSamples]
];

export const soundCatalog: Sound[] = catalogByCategory.flatMap(([cat, variants]) => buildSounds(cat, variants));
