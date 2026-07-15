import DashboardShell from '@/components/DashboardShell';
import { sounds } from '@/lib/mock-data';
import styles from '@/components/DashboardShell.module.css';

export const metadata = { title: 'Creator dashboard' };

export default function CreatorDashboard() {
  const nav = [
    { label: 'Overview', href: '/creator', active: true },
    { label: 'Upload sound', href: '/creator/upload' },
    { label: 'Upload sample pack', href: '/creator/upload-pack' },
    { label: 'My products', href: '/creator/products' },
    { label: 'Sales & earnings', href: '/creator/earnings' },
    { label: 'Analytics', href: '/creator/analytics' },
    { label: 'Payout settings', href: '/creator/payouts' }
  ];

  const myUploads = sounds.slice(0, 5);

  return (
    <DashboardShell title="Creator studio" nav={nav}>
      <div className={styles.statGrid}>
        <div className={styles.statCard}><span className={styles.statLabel}>This month's sales</span><span className={styles.statValue}>$342</span></div>
        <div className={styles.statCard}><span className={styles.statLabel}>Total downloads</span><span className={styles.statValue}>18.4K</span></div>
        <div className={styles.statCard}><span className={styles.statLabel}>Followers</span><span className={styles.statValue}>1,204</span></div>
        <div className={styles.statCard}><span className={styles.statLabel}>Avg. rating</span><span className={styles.statValue}>4.8</span></div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h4>My uploads</h4>
        <a href="/creator/upload" style={{ fontSize: 13, color: 'var(--wave)', fontWeight: 600 }}>+ Upload new sound</a>
      </div>
      <table className={styles.table}>
        <thead>
          <tr><th>Sound</th><th>Status</th><th>Price</th><th>Downloads</th><th>Earnings</th><th></th></tr>
        </thead>
        <tbody>
          {myUploads.map((s) => (
            <tr key={s.id}>
              <td>{s.title}</td>
              <td>Published</td>
              <td>{s.price === 0 ? 'Free' : `$${s.price.toFixed(2)}`}</td>
              <td>{s.downloads.toLocaleString()}</td>
              <td>${(s.downloads * s.price * 0.85).toFixed(0)}</td>
              <td><a href={`/creator/products/${s.slug}`} style={{ color: 'var(--wave)' }}>Edit</a></td>
            </tr>
          ))}
        </tbody>
      </table>
    </DashboardShell>
  );
}
