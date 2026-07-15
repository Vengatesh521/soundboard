import Link from 'next/link';
import { SamplePack } from '@/lib/mock-data';
import styles from './PackCard.module.css';

export default function PackCard({ pack }: { pack: SamplePack }) {
  return (
    <Link href={`/packs/${pack.slug}`} className={styles.card}>
      <div
        className={styles.cover}
        style={
          pack.posterUrl
            ? { backgroundImage: `url(${pack.posterUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }
            : { background: `linear-gradient(150deg, ${pack.coverColor}, #0b0c10)` }
        }
      >
        <span className={styles.count}>{pack.soundCount} sounds</span>
      </div>
      <div className={styles.body}>
        <span className={styles.title}>{pack.title}</span>
        <span className={styles.creator}>{pack.creator.name}</span>
        <span className={styles.price}>{pack.price === 0 ? 'Free' : `$${pack.price.toFixed(2)}`}</span>
      </div>
    </Link>
  );
}
