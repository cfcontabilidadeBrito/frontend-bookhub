import type { ComponentProps } from "react";
import styles from "./Table.module.css";

// Tabela responsiva: em telas pequenas cada linha vira um "card"
// e o rótulo da coluna vem do atributo label do <Td>.
export function Table({ className, ...rest }: ComponentProps<"table">) {
  return (
    <div className={styles.wrapper}>
      <table className={`${styles.table} ${className ?? ""}`} {...rest} />
    </div>
  );
}

export function Th({ align, ...rest }: ComponentProps<"th"> & { align?: "left" | "right" }) {
  return <th className={align === "right" ? styles.right : undefined} {...rest} />;
}

export function Td({ label, align, ...rest }: ComponentProps<"td"> & { label?: string; align?: "left" | "right" }) {
  return <td data-label={label} className={align === "right" ? styles.right : undefined} {...rest} />;
}
