import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import SoundCard from '@/components/SoundCard';
import CardGrid from '@/components/CardGrid';
import SoundDetailPlayer from '@/components/SoundDetailPlayer';
import DownloadCta from '@/components/DownloadCta';
import RealSoundDetailPlayer, { RealDownloadCta } from '@/components/RealSoundDetailPlayer';
import { getLiveSound } from '@/lib/fetch-sound';
import { sounds, formatDuration } from '@/lib/mock-data';
import styles from './page.module.css';

function getSound(slug: string) {
  return sounds.find((s) => s.slug === slug);
}

export function generateStaticParams() {
  return sounds.map((s) => ({ id: s.slug }));
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const live = await getLiveSound(params.id);
  if (live) {
    return {
      title: live.title,
      description: `${live.title} by ${live.creatorName} — ${live.categoryName} sound, ${formatDuration(live.durationSeconds)}. ${live.price === 0 ? 'Free download.' : `$${live.price.toFixed(2)}`}`
    };
  }
  const sound = getSound(params.id);
  if (!sound) return {};
  return {
    title: sound.title,
    description: `${sound.title} by ${sound.creator.name} — ${sound.category} sound, ${formatDuration(sound.durationSeconds)}. ${sound.price === 0 ? 'Free download.' : `$${sound.price.toFixed(2)}`}`,
    openGraph: { title: sound.title, description: `${sound.category} sound by ${sound.creator.name}` }
  };
}

export default async function SoundDetailPage({ params }: { params: { id: string } }) {
  const live = await getLiveSound(params.id);

  if (live) {
    const jsonLd = {
      '@context': 'https://schema.org', '@type': 'AudioObject', name: live.title,
      creator: { '@type': 'Person', name: live.creatorName }, duration: `PT${live.durationSeconds}S`, encodingFormat: live.fileFormat
    };
    return (
      <div className="container">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <div className={styles.layout}>
          <div className={styles.main}>
            <span className={styles.category}>{live.categoryName}</span>
            <h1 className={styles.title}>{live.title}</h1>
            <span className={styles.creator}>by {live.creatorName}</span>

            <div className={styles.player}>
              <RealSoundDetailPlayer sound={live} />
            </div>

            <div className={styles.actions}>
              <RealDownloadCta sound={live} />
            </div>

            <dl className={styles.specs}>
              <div><dt>Duration</dt><dd>{formatDuration(live.durationSeconds)}</dd></div>
              <div><dt>Format</dt><dd>{live.fileFormat}</dd></div>
              <div><dt>File size</dt><dd>{(live.fileSizeKb / 1024).toFixed(1)} MB</dd></div>
              <div><dt>Downloads</dt><dd>{live.downloads.toLocaleString()}</dd></div>
              <div><dt>Views</dt><dd>{live.views.toLocaleString()}</dd></div>
              <div><dt>Rating</dt><dd>{live.rating.toFixed(1)} / 5</dd></div>
            </dl>

            <div className={styles.tagList}>
              {live.tags.map((t) => <span key={t} className={styles.tag}>#{t}</span>)}
            </div>
          </div>

          <aside className={styles.sidebar}>
            <h4>License</h4>
            <p className={styles.licenseText}>
              Standard license: use in personal and commercial projects. Redistribution
              of the raw audio file as a standalone asset is not permitted.
            </p>
          </aside>
        </div>
      </div>
    );
  }

  const sound = getSound(params.id);
  if (!sound) notFound();

  const related = sounds.filter((s) => s.category === sound.category && s.id !== sound.id).slice(0, 4);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AudioObject',
    name: sound.title,
    creator: { '@type': 'Person', name: sound.creator.name },
    duration: `PT${sound.durationSeconds}S`,
    encodingFormat: sound.fileFormat
  };

  return (
    <div className="container">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className={styles.layout}>
        <div className={styles.main}>
          <span className={styles.category}>{sound.category}</span>
          <h1 className={styles.title}>{sound.title}</h1>
          <a href={`/creator/${sound.creator.handle.replace('@', '')}`} className={styles.creator}>
            by {sound.creator.name} {sound.creator.verified && '✓'}
          </a>

          <div className={styles.player}>
            <SoundDetailPlayer sound={sound} />
          </div>

          <div className={styles.actions}>
            <DownloadCta sound={sound} />
            <button className={styles.iconBtn} aria-label="Add to favorites">♡ {sound.likes}</button>
            <button className={styles.iconBtn} aria-label="Add to wishlist">＋ Wishlist</button>
          </div>

          <dl className={styles.specs}>
            <div><dt>Duration</dt><dd>{formatDuration(sound.durationSeconds)}</dd></div>
            <div><dt>Format</dt><dd>{sound.fileFormat.toUpperCase()}</dd></div>
            <div><dt>File size</dt><dd>{(sound.fileSizeKb / 1024).toFixed(1)} MB</dd></div>
            <div><dt>Downloads</dt><dd>{sound.downloads.toLocaleString()}</dd></div>
            <div><dt>Views</dt><dd>{sound.views.toLocaleString()}</dd></div>
            <div><dt>Rating</dt><dd>{sound.rating} / 5</dd></div>
          </dl>

          <div className={styles.tagList}>
            {sound.tags.map((t) => <span key={t} className={styles.tag}>#{t}</span>)}
          </div>

          <section className={styles.comments}>
            <h3>Comments</h3>
            <textarea placeholder="Leave a comment…" rows={3} />
            <button className={styles.commentBtn}>Post comment</button>
          </section>
        </div>

        <aside className={styles.sidebar}>
          <h4>License</h4>
          <p className={styles.licenseText}>
            Standard license: use in personal and commercial projects. Redistribution
            of the raw audio file as a standalone asset is not permitted.
          </p>
          <a href="/licensing" className={styles.licenseLink}>Read full license terms →</a>
        </aside>
      </div>

      <section className={styles.related}>
        <h3>Related sounds</h3>
        <CardGrid cols={2}>
          {related.map((s) => <SoundCard key={s.id} sound={s} />)}
        </CardGrid>
      </section>
    </div>
  );
}
