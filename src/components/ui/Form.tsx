import type { ComponentProps, ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import styles from "./Form.module.css";

type FieldProps = {
  label?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
};

// Agrupa label + controle + dica/erro com espaçamento padrão
export function Field({ label, hint, error, children }: FieldProps) {
  return (
    <label className={styles.field}>
      {label && <span className={styles.label}>{label}</span>}
      {children}
      {error ? <span className={styles.error}>{error}</span> : hint && <span className={styles.hint}>{hint}</span>}
    </label>
  );
}

type InputProps = ComponentProps<"input"> & { icon?: ReactNode };

export function Input({ icon, className, ...rest }: InputProps) {
  return (
    <span className={`${styles.control} ${icon ? styles.withIcon : ""} ${className ?? ""}`}>
      {icon && <span className={styles.icon}>{icon}</span>}
      <input className={styles.input} {...rest} />
    </span>
  );
}

export function Select({ className, children, ...rest }: ComponentProps<"select">) {
  return (
    <span className={`${styles.control} ${className ?? ""}`}>
      <select className={`${styles.input} ${styles.select}`} {...rest}>
        {children}
      </select>
      <ChevronDown size={16} className={styles.chevron} />
    </span>
  );
}
