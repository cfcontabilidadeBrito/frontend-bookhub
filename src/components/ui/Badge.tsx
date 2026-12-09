import type { ReactNode } from "react";
import type { StatusEmprestimo } from "@/lib/types";
import styles from "./Badge.module.css";

export type BadgeTone = "neutral" | "primary" | "success" | "warning" | "danger";

export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`}>
      <span className={styles.dot} />
      {children}
    </span>
  );
}

const STATUS: Record<StatusEmprestimo, { tone: BadgeTone; label: string }> = {
  ativo: { tone: "primary", label: "Ativo" },
  devolvido: { tone: "success", label: "Devolvido" },
  atrasado: { tone: "danger", label: "Atrasado" },
  pendente: { tone: "warning", label: "Pendente" },
};

export function StatusBadge({ status }: { status: StatusEmprestimo }) {
  const s = STATUS[status] ?? { tone: "neutral" as const, label: status };
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export function DisponibilidadeBadge({ estoque }: { estoque: number }) {
  if (estoque <= 0) return <Badge tone="danger">Indisponível</Badge>;
  if (estoque <= 2) return <Badge tone="warning">Últimas unidades</Badge>;
  return <Badge tone="success">Disponível</Badge>;
}
