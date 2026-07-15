import { sounds, categories } from '@/lib/mock-data';
import SearchResults from '@/components/SearchResults';
import styles from './page.module.css';

export const metadata = { title: 'Search sounds' };

export default function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams.q?.toLowerCase() ?? '';
  let demoResults = sounds;
  if (q) demoResults = demoResults.filter((s) => s.title.toLowerCase().includes(q) || s.tags.some((t) => t.includes(q)));

  return (
    <div className={`container ${styles.layout}`}>
      <aside className={styles.filters}>
        <h4>Category</h4>
        <div className={styles.checkGroup}>
          {categories.slice(0, 8).map((c) => (
            <label key={c.name}><input type="checkbox" /> {c.name}</label>
          ))}
        </div>

        <h4>Price</h4>
        <div className={styles.checkGroup}>
          <label><input type="radio" name="price" /> All</label>
          <label><input type="radio" name="price" /> Free</label>
          <label><input type="radio" name="price" /> Paid</label>
        </div>

        <h4>Duration</h4>
        <div className={styles.checkGroup}>
          <label><input type="radio" name="duration" /> Any</label>
          <label><input type="radio" name="duration" /> Under 5s</label>
          <label><input type="radio" name="duration" /> 5–30s</label>
          <label><input type="radio" name="duration" /> 30s+</label>
        </div>

        <h4>Format</h4>
        <div className={styles.checkGroup}>
          <label><input type="checkbox" /> MP3</label>
          <label><input type="checkbox" /> WAV</label>
        </div>
      </aside>

      <div className={styles.results}>
        <div className={styles.resultsHead}>
          <select defaultValue="relevance" aria-label="Sort by">
            <option value="relevance">Most relevant</option>
            <option value="popular">Most downloaded</option>
            <option value="latest">Latest</option>
            <option value="rating">Highest rated</option>
          </select>
        </div>
        <SearchResults q={q} demoResults={demoResults} />
      </div>
    </div>
  );
}
