"use client";

import { useTransition } from "react";
import { Undo2 } from "lucide-react";
import { devolverEmprestimoAction } from "@/app/dashboard/actions";
import { StatusBadge } from "@/components/ui/Badge";
import { BookCover } from "@/components/ui/BookCover";
import { Button } from "@/components/ui/Button";
import { Table, Td, Th } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { formatarData } from "@/lib/format";
import type { Emprestimo } from "@/lib/types";
import styles from "./EmprestimosTable.module.css";

export function EmprestimosTable({ emprestimos, comAcoes = false }: { emprestimos: Emprestimo[]; comAcoes?: boolean }) {
  return (
    <Table>
      <thead>
        <tr>
          <Th>Livro</Th>
          <Th>Usuário</Th>
          <Th>Empréstimo</Th>
          <Th>Devolução prevista</Th>
          <Th>Status</Th>
          {comAcoes && <Th align="right">Ações</Th>}
        </tr>
      </thead>
      <tbody>
        {emprestimos.map((e) => (
          <tr key={e.id}>
            <Td>
              <span className={styles.livro}>
                <BookCover titulo={e.livro} capaUrl={e.capaUrl} size="sm" />
                <span className={styles.titulo}>{e.livro}</span>
              </span>
            </Td>
            <Td label="Usuário">{e.usuario}</Td>
            <Td label="Empréstimo" className="tabular">{formatarData(e.emprestadoEm)}</Td>
            <Td label="Devolução prevista" className="tabular">
              {e.devolvidoEm ? (
                <span className={styles.sub}>Devolvido em {formatarData(e.devolvidoEm)}</span>
              ) : (
                formatarData(e.devolucaoPrevista)
              )}
            </Td>
            <Td label="Status">
              <StatusBadge status={e.status} />
            </Td>
            {comAcoes && (
              <Td label="Ações" align="right">
                {e.status !== "devolvido" ? <DevolverButton id={e.id} /> : <span className={styles.sub}>—</span>}
              </Td>
            )}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

function DevolverButton({ id }: { id: number }) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="secondary"
      size="sm"
      loading={pending}
      onClick={() =>
        startTransition(async () => {
          const r = await devolverEmprestimoAction(id);
          toast({ tone: r.ok ? "success" : "warning", title: r.ok ? "Devolução registrada" : "Não foi possível devolver", description: r.mensagem });
        })
      }
    >
      {!pending && <Undo2 size={14} />}
      Devolver
    </Button>
  );
}
