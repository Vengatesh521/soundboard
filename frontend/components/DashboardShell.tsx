import Link from 'next/link';
import styles from './DashboardShell.module.css';

export default function DashboardShell({
  title,
  nav,
  children
}: {
  title: string;
  nav: { label: string; href: string; active?: boolean }[];
  children: React.ReactNode;
}) {
  return (
    <div className={`container ${styles.layout}`}>
      <aside className={styles.sidebar}>
        <h3>{title}</h3>
        <nav>
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className={item.active ? styles.active : ''}>
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
