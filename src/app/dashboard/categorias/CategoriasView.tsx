"use client";

import { useState } from "react";
import { Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { atualizarCategoriaAction, criarCategoriaAction, removerCategoriaAction } from "@/app/dashboard/actions";
import { ConfirmAction } from "@/components/library/ConfirmAction";
import { ActionFormModal } from "@/components/library/ActionFormModal";
import { PageHeader } from "@/components/library/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, Input } from "@/components/ui/Form";
import { Table, Td, Th } from "@/components/ui/Table";
import { categoriasDoLivro, type Categoria, type Livro } from "@/lib/types";
import styles from "../listas.module.css";

export function CategoriasView({
  categorias,
  livros,
  isAdmin,
}: {
  categorias: Categoria[] | null;
  livros: Livro[] | null;
  isAdmin: boolean;
}) {
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState<Categoria | null>(null);
  // Conta o livro em TODAS as categorias dele (relação N:N), não só na principal
  const porCategoria = (id: number) => livros?.filter((l) => categoriasDoLivro(l).some((c) => c.id === id)).length;

  return (
    <>
      <PageHeader
        title="Categorias"
        description="Organize o acervo por gênero, área ou coleção."
        actions={isAdmin ? <Button onClick={() => setModal(true)}><Plus size={16} /> Nova categoria</Button> : undefined}
      />

      <Card padded={false}>
        {!categorias || categorias.length === 0 ? (
          <EmptyState
            icon={<Tags size={22} />}
            title={categorias === null ? "Categorias aguardando integração" : "Nenhuma categoria"}
            description={categorias === null ? <>Conecte <code>GET /categorias</code>.</> : "Crie a primeira categoria."}
          />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Categoria</Th>
                <Th align="right">Livros</Th>
                {isAdmin && <Th align="right">Ações</Th>}
              </tr>
            </thead>
            <tbody>
              {categorias.map((c) => (
                <tr key={c.id}>
                  <Td><strong className="serif">{c.nome}</strong></Td>
                  <Td label="Livros" align="right" className="tabular">
                    {porCategoria(c.id) ?? <span className={styles.sub}>—</span>}
                  </Td>
                  {isAdmin && (
                    <Td label="Ações" align="right">
                      <span style={{ display: "inline-flex", gap: 8 }}>
                        <Button variant="secondary" size="sm" onClick={() => setEditando(c)}>
                          <Pencil size={14} /> Editar
                        </Button>
                        <ConfirmAction
                          label="Excluir"
                          icon={<Trash2 size={14} />}
                          title="Excluir categoria"
                          description={`Excluir "${c.nome}"? Os livros dela ficarão sem categoria.`}
                          confirmLabel="Excluir"
                          danger
                          action={() => removerCategoriaAction(c.id)}
                        />
                      </span>
                    </Td>
                  )}
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <ActionFormModal
        open={modal}
        onClose={() => setModal(false)}
        title="Nova categoria"
        submitLabel="Criar categoria"
        action={criarCategoriaAction}
      >
        <Field label="Nome">
          <Input name="nome" required autoFocus placeholder="Ex.: Literatura brasileira" />
        </Field>
      </ActionFormModal>

      <ActionFormModal
        key={editando?.id ?? "nova"}
        open={editando !== null}
        onClose={() => setEditando(null)}
        title="Editar categoria"
        submitLabel="Salvar"
        action={(fd) => atualizarCategoriaAction(editando!.id, fd)}
      >
        <Field label="Nome">
          <Input name="nome" required autoFocus defaultValue={editando?.nome} />
        </Field>
      </ActionFormModal>
    </>
  );
}
