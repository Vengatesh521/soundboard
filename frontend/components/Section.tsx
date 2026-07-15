import Link from 'next/link';
import styles from './Section.module.css';

export default function Section({
  title,
  eyebrow,
  href,
  children
}: {
  title: string;
  eyebrow?: string;
  href?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={styles.section}>
      <div className={`container ${styles.head}`}>
        <div>
          {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
          <h2 className={styles.title}>{title}</h2>
        </div>
        {href && <Link href={href} className={styles.viewAll}>View all →</Link>}
      </div>
      <div className="container">{children}</div>
    </section>
  );
}
