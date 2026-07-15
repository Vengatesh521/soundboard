import Hero from '@/components/Hero';
import Section from '@/components/Section';
import CategoryGrid from '@/components/CategoryGrid';
import PopularSection from '@/components/PopularSection';
import LiveSoundGrid from '@/components/LiveSoundGrid';
import PacksSection from '@/components/PacksSection';
import { sounds, samplePacks } from '@/lib/mock-data';
import styles from './page.module.css';

// Demo-mode fallbacks only — these render when no backend is configured
// (NEXT_PUBLIC_API_URL unset). Once connected to a real database, every
// section below fetches live data and shows an empty state until you upload.
const featured = sounds.slice(0, 4);
const trending = [...sounds].sort((a, b) => b.views - a.views).slice(0, 4);
const popular = [...sounds].sort((a, b) => b.downloads - a.downloads).slice(0, 4);
const latest = [...sounds].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 4);
const funny = sounds.filter((s) => s.category === 'Meme' || s.category === 'Funny').slice(0, 4);
const featuredCreators = Array.from(new Map(sounds.map((s) => [s.creator.id, s.creator])).values());

export default function HomePage() {
  return (
    <>
      <Hero />

      <Section title="Most popular" eyebrow="All-time downloads" href="/search?sort=popular">
        <PopularSection fallback={popular} />
      </Section>

      <Section title="Categories" eyebrow="Browse">
        <CategoryGrid />
      </Section>

      <Section title="Featured sounds" eyebrow="Handpicked" href="/all-sounds">
        <LiveSoundGrid query={{ limit: 4 }} fallback={featured} emptyLabel="No sounds published yet." />
      </Section>

      <Section title="Trending now" eyebrow="Hot this week" href="/all-sounds">
        <LiveSoundGrid query={{ sort: 'popular', limit: 4 }} fallback={trending} emptyLabel="No sounds published yet." />
      </Section>

      <Section title="Funny & meme sounds" eyebrow="Just for laughs" href="/category/meme">
        <LiveSoundGrid query={{ category: 'meme', limit: 4 }} fallback={funny} emptyLabel="No sounds in this category yet." />
      </Section>

      <Section title="Latest uploads" eyebrow="Fresh" href="/all-sounds">
        <LiveSoundGrid query={{ sort: 'latest', limit: 4 }} fallback={latest} emptyLabel="No sounds published yet." />
      </Section>

      <Section title="Featured sample packs" eyebrow="Bundles" href="/all-sounds">
        <PacksSection fallback={samplePacks} />
      </Section>

      <Section title="Featured creators" eyebrow="Meet the makers">
        <div className={styles.creators}>
          {featuredCreators.map((c) => (
            <div key={c.id} className={styles.creatorCard}>
              <div className={styles.avatar}>{c.name.charAt(0)}</div>
              <div>
                <div className={styles.creatorName}>
                  {c.name} {c.verified && <span className={styles.verified}>✓</span>}
                </div>
                <div className={styles.creatorHandle}>{c.handle} · {c.followers.toLocaleString()} followers</div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <section className={styles.newsletterBand}>
        <div className={`container ${styles.newsletterInner}`}>
          <div>
            <h2>Get new sounds in your inbox</h2>
            <p>Weekly picks from top creators. No spam, unsubscribe anytime.</p>
          </div>
          <form className={styles.newsletterForm}>
            <input type="email" placeholder="you@email.com" aria-label="Email address" />
            <button type="submit">Subscribe</button>
          </form>
        </div>
      </section>
    </>
  );
}
