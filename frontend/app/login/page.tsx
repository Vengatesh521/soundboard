import Link from 'next/link';
import styles from './auth.module.css';

export const metadata = { title: 'Log in' };

export default function LoginPage() {
  return (
    <div className={styles.wrap}>
      <h1>Welcome back</h1>
      <p className="sub">Log in to download, purchase and manage your sounds.</p>

      <form className={styles.form}>
        <label>Email<input type="email" name="email" required /></label>
        <label>Password<input type="password" name="password" required /></label>
        <div className={styles.forgot}><Link href="/forgot-password">Forgot password?</Link></div>
        <button type="submit" className={styles.submit}>Log in</button>
      </form>

      <p className={styles.altAction}>
        Don't have an account? <Link href="/register">Sign up</Link>
      </p>
    </div>
  );
}
