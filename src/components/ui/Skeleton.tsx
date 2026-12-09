import styles from "./Skeleton.module.css";

export function Skeleton({ width = "100%", height = 14, radius }: { width?: number | string; height?: number | string; radius?: number }) {
  return <span className={styles.skeleton} style={{ width, height, borderRadius: radius }} aria-hidden />;
}

export function SkeletonRows({ rows = 5 }: { rows?: number }) {
  return (
    <div className={styles.rows} aria-busy="true" aria-label="Carregando">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={styles.row}>
          <Skeleton width={36} height={36} radius={6} />
          <div className={styles.lines}>
            <Skeleton width="40%" />
            <Skeleton width="24%" height={12} />
          </div>
          <Skeleton width={72} height={22} radius={999} />
        </div>
      ))}
    </div>
  );
}
