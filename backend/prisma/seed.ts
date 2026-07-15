import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const CATEGORIES: { name: string; icon: string }[] = [
  { name: 'UI Sounds', icon: '🖱️' }, { name: 'Notification', icon: '🔔' },
  { name: 'Button Clicks', icon: '🔘' }, { name: 'Keyboard', icon: '⌨️' },
  { name: 'Game Sounds', icon: '🎮' }, { name: 'Meme', icon: '😂' },
  { name: 'Funny', icon: '🤪' }, { name: 'Ambient', icon: '🌫️' },
  { name: 'Nature', icon: '🌿' }, { name: 'Horror', icon: '👻' },
  { name: 'Anime', icon: '⛩️' }, { name: 'Cartoon', icon: '🎨' },
  { name: 'Animals', icon: '🐾' }, { name: 'Vehicles', icon: '🚗' },
  { name: 'Music Loops', icon: '🎵' }, { name: 'Cinematic', icon: '🎬' },
  { name: 'Sci-Fi', icon: '🛸' }, { name: 'Electronic', icon: '🎛️' },
  { name: 'Voice Effects', icon: '🗣️' }, { name: 'Podcast', icon: '🎙️' },
  { name: 'Drum Samples', icon: '🥁' }, { name: 'Instrument Samples', icon: '🎹' }
];

async function main() {
  for (const cat of CATEGORIES) {
    const slug = cat.name.toLowerCase().replace(/\s+/g, '-');
    await prisma.category.upsert({
      where: { slug },
      update: { icon: cat.icon },
      create: { name: cat.name, slug, icon: cat.icon }
    });
  }
  console.log(`Seeded ${CATEGORIES.length} categories.`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
