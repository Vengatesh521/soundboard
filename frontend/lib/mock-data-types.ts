import { Recipe } from './synth-engine';

export type Category =
  | 'UI Sounds' | 'Notification' | 'Button Clicks' | 'Keyboard' | 'Game Sounds'
  | 'Meme' | 'Funny' | 'Ambient' | 'Nature' | 'Horror' | 'Anime' | 'Cartoon'
  | 'Animals' | 'Vehicles' | 'Music Loops' | 'Cinematic' | 'Sci-Fi'
  | 'Electronic' | 'Voice Effects' | 'Podcast' | 'Drum Samples' | 'Instrument Samples';

export interface Creator {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string;
  verified: boolean;
  followers: number;
}

export interface Sound {
  id: string;
  title: string;
  slug: string;
  creator: Creator;
  category: Category;
  tags: string[];
  price: number; // 0 = free
  durationSeconds: number;
  fileFormat: 'mp3' | 'wav';
  fileSizeKb: number;
  downloads: number;
  views: number;
  likes: number;
  rating: number; // 0-5
  waveform: number[]; // normalized bar heights 0-1, for visualization
  createdAt: string;
  recipe: Recipe; // real synthesis recipe — this IS the sound, no audio file
}

export interface SamplePack {
  id: string;
  title: string;
  slug: string;
  creator: Creator;
  price: number;
  soundCount: number;
  coverColor: string;
  posterUrl?: string; // real uploaded cover image, takes priority over coverColor gradient
}
