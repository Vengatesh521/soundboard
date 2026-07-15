import { MetadataRoute } from 'next';
import { sounds, categories } from '@/lib/mock-data';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://soundboard.example.com';

  const staticPages = ['', '/search', '/help', '/about', '/contact', '/creator', '/login', '/register'].map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date()
  }));

  const soundPages = sounds.map((s) => ({
    url: `${base}/sounds/${s.slug}`,
    lastModified: s.createdAt
  }));

  const categoryPages = categories.map((c) => ({
    url: `${base}/category/${c.name.toLowerCase().replace(/\s+/g, '-')}`,
    lastModified: new Date()
  }));

  return [...staticPages, ...soundPages, ...categoryPages];
}
