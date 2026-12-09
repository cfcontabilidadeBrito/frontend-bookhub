"use client";

import { useMemo, useState } from "react";
import { Plus, Repeat, Search } from "lucide-react";
import { criarEmprestimoAction } from "@/app/dashboard/actions";
import { ActionFormModal } from "@/components/library/ActionFormModal";
import { EmprestimosTable } from "@/components/library/EmprestimosTable";
import { PageHeader } from "@/components/library/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, Input, Select } from "@/components/ui/Form";
import { Pagination } from "@/components/ui/Pagination";
import type { Emprestimo, Livro, StatusEmprestimo } from "@/lib/types";
import styles from "../listas.module.css";

const POR_PAGINA = 10;

const ABAS: { id: "todos" | StatusEmprestimo; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "ativo", label: "Ativos" },
  { id: "atrasado", label: "Atrasados" },
  { id: "pendente", label: "Pendentes" },
  { id: "devolvido", label: "Devolvidos" },
];

export function EmprestimosView({ emprestimos, livros }: { emprestimos: Emprestimo[] | null; livros: Livro[] | null }) {
  const [aba, setAba] = useState<(typeof ABAS)[number]["id"]>("todos");
  const [busca, setBusca] = useState("");
  const [pagina, setPagina] = useState(1);
  const [modal, setModal] = useState(false);

  const lista = useMemo(() => emprestimos ?? [], [emprestimos]);

  const contagem = useMemo(() => {
    const c: Record<string, number> = { todos: lista.length };
    for (const e of lista) c[e.status] = (c[e.status] ?? 0) + 1;
    return c;
  }, [lista]);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return lista
      .filter((e) => aba === "todos" || e.status === aba)
      .filter((e) => !termo || e.livro.toLowerCase().includes(termo) || e.usuario.toLowerCase().includes(termo))
      .sort((a, b) => b.emprestadoEm.localeCompare(a.emprestadoEm));
  }, [lista, aba, busca]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const visiveis = filtrados.slice((paginaAtual - 1) * POR_PAGINA, paginaAtual * POR_PAGINA);

  return (
    <>
      <PageHeader
        title="Empréstimos"
        description="Controle saídas, devoluções e atrasos do acervo."
        actions={
          <Button onClick={() => setModal(true)}>
            <Plus size={16} /> Novo empréstimo
          </Button>
        }
      />

      <Card padded={false}>
        <div className={styles.tabs} role="tablist">
          {ABAS.map((a) => (
            <button
              key={a.id}
              role="tab"
              aria-selected={aba === a.id}
              className={styles.tab}
              onClick={() => {
                setAba(a.id);
                setPagina(1);
              }}
            >
              {a.label}
              {emprestimos && <span className={`${styles.count} tabular`}>{contagem[a.id] ?? 0}</span>}
            </button>
          ))}
        </div>

        <div className={styles.toolbar}>
          <Input
            className={styles.busca}
            icon={<Search size={16} />}
            placeholder="Buscar por livro ou usuário"
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value);
              setPagina(1);
            }}
            aria-label="Buscar empréstimos"
          />
        </div>

        {emprestimos === null ? (
          <EmptyState
            icon={<Repeat size={22} />}
            title="Empréstimos aguardando integração"
            description={<>Conecte <code>GET /emprestimos</code> em <code>src/lib/data.ts</code>.</>}
          />
        ) : filtrados.length === 0 ? (
          <EmptyState
            icon={<Repeat size={22} />}
            title={lista.length === 0 ? "Nenhum empréstimo registrado" : "Nenhum resultado"}
            description={lista.length === 0 ? "Registre o primeiro empréstimo." : "Ajuste a busca ou troque de aba."}
          />
        ) : (
          <EmprestimosTable emprestimos={visiveis} comAcoes />
        )}

        <Pagination page={paginaAtual} pageSize={POR_PAGINA} total={filtrados.length} onChange={setPagina} />
      </Card>

      <ActionFormModal
        open={modal}
        onClose={() => setModal(false)}
        title="Novo empréstimo"
        description="Selecione o livro. O empréstimo é registrado para o leitor logado."
        submitLabel="Registrar empréstimo"
        action={criarEmprestimoAction}
      >
        <Field label="Livro" hint={livros === null ? "Lista de livros aguardando integração (GET /livros)." : undefined}>
          <Select name="obraId" required defaultValue="">
            <option value="" disabled>Selecione um livro</option>
            {livros?.filter((l) => l.estoque > 0).map((l) => (
              <option key={l.id} value={l.id}>
                {l.titulo} — {l.autor}
              </option>
            ))}
          </Select>
        </Field>
      </ActionFormModal>
    </>
  );
}
