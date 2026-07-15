export type { Category, Creator, Sound, SamplePack } from './mock-data-types';
import { Category, Sound } from './mock-data-types';
import { soundCatalog, creators } from './sound-catalog';

// The real catalog: 500+ sounds, each with a live synthesis recipe.
export const sounds: Sound[] = soundCatalog;

const CATEGORY_ICONS: Record<Category, string> = {
  'UI Sounds': '🖱️', 'Notification': '🔔', 'Button Clicks': '🔘', 'Keyboard': '⌨️',
  'Game Sounds': '🎮', 'Meme': '😂', 'Funny': '🤪', 'Ambient': '🌫️', 'Nature': '🌿',
  'Horror': '👻', 'Anime': '⛩️', 'Cartoon': '🎨', 'Animals': '🐾', 'Vehicles': '🚗',
  'Music Loops': '🎵', 'Cinematic': '🎬', 'Sci-Fi': '🛸', 'Electronic': '🎛️',
  'Voice Effects': '🗣️', 'Podcast': '🎙️', 'Drum Samples': '🥁', 'Instrument Samples': '🎹'
};

const categoryNames = Object.keys(CATEGORY_ICONS) as Category[];

// counts are derived from the real catalog, not hardcoded
export const categories = categoryNames.map((name) => ({
  name,
  icon: CATEGORY_ICONS[name],
  count: sounds.filter((s) => s.category === name).length
}));

export const samplePacks = [
  { id: 'p1', title: 'UI Sound Essentials Vol. 1', slug: 'ui-sound-essentials-vol-1', creator: creators[0], price: 0, soundCount: 48, coverColor: '#29e7cd' },
  { id: 'p2', title: 'Meme Pack: Reaction Bombs', slug: 'meme-pack-reaction-bombs', creator: creators[2], price: 0, soundCount: 30, coverColor: '#f06595' },
  { id: 'p3', title: 'Cinematic Impacts & Risers', slug: 'cinematic-impacts-risers', creator: creators[3], price: 0, soundCount: 60, coverColor: '#845ef7' },
  { id: 'p4', title: 'Lo-fi Loop Bundle', slug: 'lofi-loop-bundle', creator: creators[1], price: 0, soundCount: 25, coverColor: '#ff922b' }
];

export function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m > 0 ? `${m}:${s.toString().padStart(2, '0')}` : `0:${s.toString().padStart(2, '0')}`;
}
