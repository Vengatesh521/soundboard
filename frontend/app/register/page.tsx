import Link from 'next/link';
import styles from './auth.module.css';

export const metadata = { title: 'Sign up' };

export default function RegisterPage() {
  return (
    <div className={styles.wrap}>
      <h1>Create your account</h1>
      <p className="sub">Free forever. Upgrade to a creator account anytime.</p>

      <form className={styles.form}>
        <label>Display name<input type="text" name="name" required /></label>
        <label>Email<input type="email" name="email" required /></label>
        <label>Password<input type="password" name="password" required minLength={8} /></label>
        <button type="submit" className={styles.submit}>Create account</button>
      </form>

      <p className={styles.altAction}>
        Already have an account? <Link href="/login">Log in</Link>
      </p>
    </div>
  );
}
