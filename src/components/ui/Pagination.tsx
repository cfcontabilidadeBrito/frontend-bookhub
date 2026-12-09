"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./Button";
import styles from "./Pagination.module.css";

type Props = { page: number; pageSize: number; total: number; onChange: (page: number) => void };

export function Pagination({ page, pageSize, total, onChange }: Props) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total === 0) return null;
  const inicio = (page - 1) * pageSize + 1;
  const fim = Math.min(page * pageSize, total);

  return (
    <nav className={styles.pagination} aria-label="Paginação">
      <span className={`${styles.info} tabular`}>
        {inicio}–{fim} de {total}
      </span>
      <div className={styles.controls}>
        <Button variant="secondary" size="sm" iconOnly onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Página anterior">
          <ChevronLeft size={16} />
        </Button>
        <span className={`${styles.current} tabular`}>
          {page} / {pages}
        </span>
        <Button variant="secondary" size="sm" iconOnly onClick={() => onChange(page + 1)} disabled={page >= pages} aria-label="Próxima página">
          <ChevronRight size={16} />
        </Button>
      </div>
    </nav>
  );
}
