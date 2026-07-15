import Link from 'next/link';
import styles from './Footer.module.css';

const columns = [
  { title: 'Explore', links: [['Categories', '/category/meme'], ['Sample packs', '/search?type=pack'], ['Free sounds', '/search?price=free'], ['New releases', '/search?sort=latest']] },
  { title: 'Creators', links: [['Start selling', '/creator'], ['Creator dashboard', '/dashboard'], ['Licensing', '/licensing'], ['How to record sounds', '/help/record-sounds']] },
  { title: 'Company', links: [['About', '/about'], ['Blog', '/blog'], ['Contact', '/contact'], ['Help center', '/help']] },
  { title: 'Legal', links: [['Terms of service', '/terms'], ['Privacy policy', '/privacy'], ['DMCA', '/dmca'], ['Cookies', '/cookies']] }
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.brand}>
          <div className={styles.logo}>SoundBoard</div>
          <p>Sound effects, loops and samples from real creators.</p>
          <form className={styles.newsletter}>
            <input type="email" placeholder="you@email.com" aria-label="Email for newsletter" />
            <button type="submit">Subscribe</button>
          </form>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h4>{col.title}</h4>
            <ul>
              {col.links.map(([label, href]) => (
                <li key={href}><Link href={href}>{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className={`container ${styles.bottom}`}>
        <span>© {new Date().getFullYear()} SoundBoard. All rights reserved.</span>
      </div>
    </footer>
  );
}
