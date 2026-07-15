'use client';

import Link from 'next/link';
import { useState } from 'react';
import styles from './Navbar.module.css';

const NAV_LINKS = [
  { href: '/all-sounds', label: 'All Sounds' },
  { href: '/category/meme', label: 'Categories' },
  { href: '/generate', label: 'Generate' },
  { href: '/creator', label: 'Sell sounds' },
  { href: '/help', label: 'Help' }
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.logo} onClick={() => setOpen(false)}>
          <span className={styles.logoMark} />
          SoundBoard
        </Link>

        <form action="/search" className={styles.search} role="search">
          <input
            type="search"
            name="q"
            placeholder="Search sounds, packs, creators…"
            aria-label="Search sounds"
          />
          <button type="submit" aria-label="Submit search">⏎</button>
        </form>

        <nav className={styles.links} aria-label="Primary">
          {NAV_LINKS.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          <Link href="/login" className={styles.login}>Log in</Link>
          <Link href="/register" className={styles.cta}>Sign up</Link>
        </nav>

        <button
          className={styles.menuBtn}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span className={open ? styles.iconOpen : styles.iconClosed} />
        </button>
      </div>

      {open && (
        <div className={styles.mobilePanel}>
          <form action="/search" className={styles.mobileSearch} role="search">
            <input type="search" name="q" placeholder="Search sounds…" aria-label="Search sounds" />
          </form>
          <nav className={styles.mobileLinks}>
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</Link>
            ))}
            <Link href="/login" onClick={() => setOpen(false)}>Log in</Link>
            <Link href="/register" className={styles.mobileCta} onClick={() => setOpen(false)}>Sign up</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
