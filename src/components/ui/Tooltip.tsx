import type { ReactNode } from "react";
import styles from "./Tooltip.module.css";

// Tooltip só com CSS (hover e foco do teclado)
export function Tooltip({
  content,
  side = "top",
  align = "center",
  disabled,
  children,
}: {
  content: string;
  side?: "top" | "right" | "bottom";
  /** "end": alinha pela direita (use perto da borda da tela) */
  align?: "center" | "end";
  disabled?: boolean;
  children: ReactNode;
}) {
  if (disabled) return <>{children}</>;
  return (
    <span className={styles.wrapper}>
      {children}
      <span role="tooltip" className={`${styles.tip} ${styles[side]} ${align === "end" ? styles.end : ""}`}>
        {content}
      </span>
    </span>
  );
}
