import DashboardShell from '@/components/DashboardShell';
import styles from '@/components/DashboardShell.module.css';

export const metadata = { title: 'Admin' };

export default function AdminDashboard() {
  const nav = [
    { label: 'Overview', href: '/admin', active: true },
    { label: 'Upload sound', href: '/admin/upload' },
    { label: 'Users', href: '/admin/users' },
    { label: 'Creators', href: '/admin/creators' },
    { label: 'Sounds', href: '/admin/sounds' },
    { label: 'Sample packs', href: '/admin/packs' },
    { label: 'Categories', href: '/admin/categories' },
    { label: 'Comments & reports', href: '/admin/reports' },
    { label: 'Payments', href: '/admin/payments' },
    { label: 'Featured content', href: '/admin/featured' },
    { label: 'Site analytics', href: '/admin/analytics' }
  ];

  return (
    <DashboardShell title="Admin" nav={nav}>
      <div className={styles.statGrid}>
        <div className={styles.statCard}><span className={styles.statLabel}>Total users</span><span className={styles.statValue}>28,410</span></div>
        <div className={styles.statCard}><span className={styles.statLabel}>Total sounds</span><span className={styles.statValue}>42,900</span></div>
        <div className={styles.statCard}><span className={styles.statLabel}>Revenue (30d)</span><span className={styles.statValue}>$18.2K</span></div>
        <div className={styles.statCard}><span className={styles.statLabel}>Open reports</span><span className={styles.statValue}>7</span></div>
      </div>

      <h4 style={{ marginBottom: 14 }}>Pending review</h4>
      <table className={styles.table}>
        <thead><tr><th>Item</th><th>Type</th><th>Reason</th><th>Action</th></tr></thead>
        <tbody>
          <tr><td>“Loud Airhorn Remix”</td><td>Sound</td><td>Copyright claim</td><td><a href="#" style={{ color: 'var(--wave)' }}>Review</a></td></tr>
          <tr><td>Comment on “Vine Boom”</td><td>Comment</td><td>Spam</td><td><a href="#" style={{ color: 'var(--wave)' }}>Review</a></td></tr>
          <tr><td>Creator application: @lofi.dan</td><td>Creator</td><td>Verification request</td><td><a href="#" style={{ color: 'var(--wave)' }}>Review</a></td></tr>
        </tbody>
      </table>
    </DashboardShell>
  );
}
