import type { ComponentProps, ReactNode } from "react";
import styles from "./Card.module.css";

export function Card({ className, padded = true, ...rest }: ComponentProps<"section"> & { padded?: boolean }) {
  return <section className={`${styles.card} ${padded ? styles.padded : ""} ${className ?? ""}`} {...rest} />;
}

type HeaderProps = { title: ReactNode; description?: ReactNode; action?: ReactNode };

export function CardHeader({ title, description, action }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div>
        <h2 className={styles.title}>{title}</h2>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {action}
    </header>
  );
}
