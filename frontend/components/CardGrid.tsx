import styles from './CardGrid.module.css';

export default function CardGrid({ children, cols = 4 }: { children: React.ReactNode; cols?: number }) {
  return (
    <div className={styles.grid} style={{ '--cols': cols } as React.CSSProperties}>
      {children}
    </div>
  );
}
