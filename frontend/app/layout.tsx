import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  metadataBase: new URL('https://soundboard.example.com'),
  title: {
    default: 'SoundBoard — Sound effects, loops & samples from real creators',
    template: '%s · SoundBoard'
  },
  description:
    'Browse, preview and download UI sounds, meme effects, music loops and sample packs. Free and paid. Built by creators, for creators.',
  openGraph: {
    title: 'SoundBoard',
    description: 'Sound effects, loops & samples from real creators.',
    type: 'website',
    siteName: 'SoundBoard'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SoundBoard',
    description: 'Sound effects, loops & samples from real creators.'
  },
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
