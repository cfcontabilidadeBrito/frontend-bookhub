"use client";

import { useState } from "react";
import { Plus, Tags } from "lucide-react";
import { criarCategoriaAction } from "@/app/dashboard/actions";
import { ActionFormModal } from "@/components/library/ActionFormModal";
import { PageHeader } from "@/components/library/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, Input } from "@/components/ui/Form";
import { Table, Td, Th } from "@/components/ui/Table";
import { categoriasDoLivro, type Categoria, type Livro } from "@/lib/types";
import styles from "../listas.module.css";

export function CategoriasView({ categorias, livros }: { categorias: Categoria[] | null; livros: Livro[] | null }) {
  const [modal, setModal] = useState(false);
  // Conta o livro em TODAS as categorias dele (relação N:N), não só na principal
  const porCategoria = (id: number) => livros?.filter((l) => categoriasDoLivro(l).some((c) => c.id === id)).length;

  return (
    <>
      <PageHeader
        title="Categorias"
        description="Organize o acervo por gênero, área ou coleção."
        actions={<Button onClick={() => setModal(true)}><Plus size={16} /> Nova categoria</Button>}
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
              </tr>
            </thead>
            <tbody>
              {categorias.map((c) => (
                <tr key={c.id}>
                  <Td><strong className="serif">{c.nome}</strong></Td>
                  <Td label="Livros" align="right" className="tabular">
                    {porCategoria(c.id) ?? <span className={styles.sub}>—</span>}
                  </Td>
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
    </>
  );
}
