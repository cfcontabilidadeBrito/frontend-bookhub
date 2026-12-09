import type { LucideIcon } from "lucide-react";
import styles from "./StatCard.module.css";

type Tone = "primary" | "success" | "warning" | "danger";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: number | null;
  hint: string;
  icon: LucideIcon;
  tone?: Tone;
}) {
  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <span className={styles.label}>{label}</span>
        <span className={`${styles.icon} ${styles[tone]}`}>
          <Icon size={16} />
        </span>
      </div>
      <strong className={`${styles.value} tabular`}>{value === null ? "—" : value.toLocaleString("pt-BR")}</strong>
      <span className={styles.hint}>{hint}</span>
    </article>
  );
}
