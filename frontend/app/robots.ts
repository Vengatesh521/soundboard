import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/dashboard', '/creator', '/admin'] }
    ],
    sitemap: 'https://soundboard.example.com/sitemap.xml'
  };
}
