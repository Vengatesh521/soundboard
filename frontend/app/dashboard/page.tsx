import DashboardShell from '@/components/DashboardShell';
import { sounds } from '@/lib/mock-data';
import styles from '@/components/DashboardShell.module.css';

export const metadata = { title: 'Your dashboard' };

export default function UserDashboard() {
  const nav = [
    { label: 'Overview', href: '/dashboard', active: true },
    { label: 'Purchases', href: '/dashboard/purchases' },
    { label: 'Downloads', href: '/dashboard/downloads' },
    { label: 'Favorites', href: '/dashboard/favorites' },
    { label: 'Playlists', href: '/dashboard/playlists' },
    { label: 'Account settings', href: '/dashboard/settings' }
  ];

  return (
    <DashboardShell title="My account" nav={nav}>
      <div className={styles.statGrid}>
        <div className={styles.statCard}><span className={styles.statLabel}>Purchases</span><span className={styles.statValue}>12</span></div>
        <div className={styles.statCard}><span className={styles.statLabel}>Downloads</span><span className={styles.statValue}>47</span></div>
        <div className={styles.statCard}><span className={styles.statLabel}>Favorites</span><span className={styles.statValue}>23</span></div>
        <div className={styles.statCard}><span className={styles.statLabel}>Playlists</span><span className={styles.statValue}>3</span></div>
      </div>

      <h4 style={{ marginBottom: 14 }}>Recent downloads</h4>
      <table className={styles.table}>
        <thead>
          <tr><th>Sound</th><th>Category</th><th>Date</th><th>License</th></tr>
        </thead>
        <tbody>
          {sounds.slice(0, 5).map((s) => (
            <tr key={s.id}>
              <td>{s.title}</td>
              <td>{s.category}</td>
              <td>{s.createdAt}</td>
              <td>{s.price === 0 ? 'Free' : 'Standard'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </DashboardShell>
  );
}
