import type { Metadata } from 'next';
import { sounds, categories } from '@/lib/mock-data';
import LiveSoundGrid from '@/components/LiveSoundGrid';

function findCategory(slug: string) {
  return categories.find((c) => c.name.toLowerCase().replace(/\s+/g, '-') === slug);
}

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.name.toLowerCase().replace(/\s+/g, '-') }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const cat = findCategory(params.slug);
  return { title: cat ? `${cat.name} sounds` : 'Category' };
}

export default function CategoryPage({ params }: { params: { slug: string } }) {
  const cat = findCategory(params.slug);
  const demoResults = sounds.filter((s) => s.category.toLowerCase().replace(/\s+/g, '-') === params.slug);

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
      <span style={{ fontSize: 36 }}>{cat?.icon}</span>
      <h1 style={{ fontSize: 30, marginTop: 12 }}>{cat?.name ?? 'Category'}</h1>
      <p style={{ color: 'var(--text-dim)', marginTop: 8 }}>{cat?.count.toLocaleString()} sounds in this category</p>
      <div style={{ marginTop: 28 }}>
        <LiveSoundGrid
          query={{ category: params.slug, limit: 48 }}
          fallback={demoResults}
          emptyLabel="No sounds yet in this category — be the first to upload one."
        />
      </div>
    </div>
  );
}
