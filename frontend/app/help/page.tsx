import styles from './page.module.css';

export const metadata = { title: 'Help Center' };

const tutorials = [
  { title: 'How to create your own sound effects', desc: 'Turn everyday objects and your voice into usable SFX using free tools like Audacity or your phone.', tag: 'Beginner' },
  { title: 'How to record clean audio at home', desc: 'Mic placement, room treatment on a budget, and avoiding background noise.', tag: 'Beginner' },
  { title: 'How to edit and clean up a sample', desc: 'Trimming silence, normalizing volume, removing hiss, and exporting the right format.', tag: 'Intermediate' },
  { title: 'How to upload sounds to SoundBoard', desc: 'File requirements, tagging for discoverability, and choosing the right category.', tag: 'Beginner' },
  { title: 'How to price and sell a sample pack', desc: 'Bundling sounds, setting a price, and what makes a pack sell well.', tag: 'Intermediate' },
  { title: 'How payouts work for creators', desc: 'Payment schedule, platform fee, and connecting your payout account.', tag: 'Beginner' }
];

const faqs = [
  { q: 'Is SoundBoard free to use?', a: 'Yes. Browsing, previewing, and downloading free sounds is free for everyone. A free account is only required to download or purchase.' },
  { q: 'Can I use free sounds commercially?', a: 'Most free sounds are cleared for commercial use under the standard license — check the license section on each sound\'s page, since a small number of creators set stricter terms.' },
  { q: 'How much does SoundBoard take from creator sales?', a: 'SoundBoard takes a platform fee from paid sales; the exact percentage is shown in your creator payout settings before you publish a paid sound.' },
  { q: 'What audio formats are supported for upload?', a: 'WAV and MP3 are supported. WAV is recommended for the highest quality and is required for sounds sold at a premium tier.' },
  { q: 'How do I report a copyright issue?', a: 'Use the “Report” link on any sound page, or visit our DMCA page to file a formal notice.' }
];

export default function HelpPage() {
  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 70 }}>
      <h1 style={{ fontSize: 32 }}>Help Center</h1>
      <p style={{ color: 'var(--text-dim)', marginTop: 8, maxWidth: 560 }}>
        Guides for making, uploading and selling sounds — plus answers to common questions.
      </p>

      <h2 className={styles.sectionTitle}>Tutorials</h2>
      <div className={styles.tutGrid}>
        {tutorials.map((t) => (
          <a key={t.title} href="#" className={styles.tutCard}>
            <span className={styles.tutTag}>{t.tag}</span>
            <h3>{t.title}</h3>
            <p>{t.desc}</p>
          </a>
        ))}
      </div>

      <h2 className={styles.sectionTitle}>Frequently asked questions</h2>
      <div className={styles.faqList}>
        {faqs.map((f) => (
          <details key={f.q} className={styles.faqItem}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
