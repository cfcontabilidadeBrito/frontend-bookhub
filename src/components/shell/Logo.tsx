import { BookOpen } from "lucide-react";
import styles from "./Logo.module.css";

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <span className={styles.logo}>
      <span className={styles.mark}>
        <BookOpen size={18} strokeWidth={2.2} />
      </span>
      {!compact && <span className={`serif ${styles.name}`}>BookHub</span>}
    </span>
  );
}
