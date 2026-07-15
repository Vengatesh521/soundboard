import Link from 'next/link';
import { categories } from '@/lib/mock-data';
import styles from './CategoryGrid.module.css';

export default function CategoryGrid() {
  return (
    <div className={styles.grid}>
      {categories.map((cat) => (
        <Link
          key={cat.name}
          href={`/category/${cat.name.toLowerCase().replace(/\s+/g, '-')}`}
          className={styles.card}
        >
          <span className={styles.icon}>{cat.icon}</span>
          <span className={styles.name}>{cat.name}</span>
          <span className={styles.count}>{cat.count.toLocaleString()} sounds</span>
        </Link>
      ))}
    </div>
  );
}
