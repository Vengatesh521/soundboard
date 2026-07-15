import type { Metadata } from 'next';
import { sounds } from '@/lib/mock-data';
import AllSoundsGrid from '@/components/AllSoundsGrid';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'All Sounds',
  description: 'Every sound on SoundBoard in one place — free, alphabetical, play and download instantly.'
};

export default function AllSoundsPage() {
  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 70 }}>
      <span className={styles.eyebrow}>Every sound · A–Z</span>
      <h1 className={styles.title}>All Sounds</h1>
      <AllSoundsGrid demoSounds={sounds} />
    </div>
  );
}
