'use client';

import styles from './Waveform.module.css';

export default function Waveform({
  bars,
  color = 'var(--wave)',
  animated = false,
  height = 40
}: {
  bars: number[];
  color?: string;
  animated?: boolean;
  height?: number;
}) {
  return (
    <div className={styles.wrap} style={{ height }}>
      {bars.map((h, i) => (
        <span
          key={i}
          className={animated ? styles.barAnimated : styles.bar}
          style={{
            height: `${Math.max(h * 100, 8)}%`,
            background: color,
            animationDelay: animated ? `${i * 0.025}s` : undefined
          }}
        />
      ))}
    </div>
  );
}
