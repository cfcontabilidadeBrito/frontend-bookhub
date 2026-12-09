"use client";

import { useState, useTransition } from "react";
import { Building2, Pencil, Plus, Power, Trash2 } from "lucide-react";
import {
  alterarStatusEmpresaAction,
  atualizarEmpresaAction,
  criarEmpresaAction,
  removerEmpresaAction,
  usarEmpresaAction,
} from "@/app/dashboard/actions";
import { ActionFormModal } from "@/components/library/ActionFormModal";
import { ConfirmAction } from "@/components/library/ConfirmAction";
import { PageHeader } from "@/components/library/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, Input } from "@/components/ui/Form";
import { Table, Td, Th } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import type { Empresa } from "@/lib/types";

export function EmpresasView({ empresas, atualId }: { empresas: Empresa[]; atualId: number | null }) {
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState<Empresa | null>(null);

  return (
    <>
      <PageHeader
        title="Empresas"
        description="Empresas às quais você tem acesso."
        actions={<Button onClick={() => setModal(true)}><Plus size={16} /> Nova empresa</Button>}
      />
      <Card padded={false}>
        {empresas.length === 0 ? (
          <EmptyState icon={<Building2 size={22} />} title="Nenhuma empresa vinculada" />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Empresa</Th>
                <Th>CNPJ</Th>
                <Th>Seu papel</Th>
                <Th>Status</Th>
                <Th align="right">Ações</Th>
              </tr>
            </thead>
            <tbody>
              {empresas.map((e) => {
                const ativa = e.ativo && e.vinculoAtivo;
                const admin = e.papel === "admin" && e.vinculoAtivo;
                return (
                  <tr key={e.id}>
                    <Td>
                      <strong>{e.nome}</strong> {atualId === e.id && <Badge tone="primary">Atual</Badge>}
                    </Td>
                    <Td label="CNPJ" className="tabular">{e.cnpj}</Td>
                    <Td label="Seu papel">{e.papel === "admin" ? "Administrador" : "Leitor"}</Td>
                    <Td label="Status">
                      <Badge tone={ativa ? "success" : "neutral"}>{ativa ? "Ativa" : "Inativa"}</Badge>
                    </Td>
                    <Td label="Ações" align="right">
                      <span style={{ display: "inline-flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
                        {ativa && atualId !== e.id && <UsarEmpresa empresa={e} />}
                        {admin && (
                          <>
                            <Button variant="secondary" size="sm" onClick={() => setEditando(e)}>
                              <Pencil size={14} /> Editar
                            </Button>
                            <ConfirmAction
                              label={e.ativo ? "Inativar" : "Ativar"}
                              icon={<Power size={14} />}
                              title={e.ativo ? "Inativar empresa" : "Ativar empresa"}
                              description={
                                e.ativo
                                  ? `Ninguém mais acessará "${e.nome}" até ela ser reativada.`
                                  : `"${e.nome}" voltará a ficar acessível.`
                              }
                              confirmLabel={e.ativo ? "Inativar" : "Ativar"}
                              danger={e.ativo}
                              action={() => alterarStatusEmpresaAction(e.id, !e.ativo)}
                            />
                            <ConfirmAction
                              label="Excluir"
                              icon={<Trash2 size={14} />}
                              title="Excluir empresa"
                              description={`Excluir "${e.nome}"? Só é possível se não houver categorias, livros ou empréstimos; caso contrário, use Inativar.`}
                              confirmLabel="Excluir"
                              danger
                              action={() => removerEmpresaAction(e.id)}
                            />
                          </>
                        )}
                      </span>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Card>

      <ActionFormModal
        open={modal}
        onClose={() => setModal(false)}
        title="Nova empresa"
        description="Você será o administrador dela."
        submitLabel="Criar empresa"
        action={criarEmpresaAction}
      >
        <Field label="Nome">
          <Input name="nome" required autoFocus />
        </Field>
        <Field label="CNPJ" hint="Opcional.">
          <Input name="cnpj" placeholder="00.000.000/0000-00" />
        </Field>
      </ActionFormModal>

      <ActionFormModal
        key={editando?.id ?? "nova"}
        open={editando !== null}
        onClose={() => setEditando(null)}
        title="Editar empresa"
        submitLabel="Salvar"
        action={(fd) => atualizarEmpresaAction(editando!.id, fd)}
      >
        <Field label="Nome">
          <Input name="nome" required autoFocus defaultValue={editando?.nome} />
        </Field>
        <Field label="CNPJ">
          <Input name="cnpj" defaultValue={editando?.cnpj ?? ""} />
        </Field>
      </ActionFormModal>
    </>
  );
}

// POST /auth/empresa - troca a empresa atual
function UsarEmpresa({ empresa }: { empresa: Empresa }) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="secondary"
      size="sm"
      loading={pending}
      onClick={() =>
        startTransition(async () => {
          const r = await usarEmpresaAction(empresa.id);
          toast({ tone: r.ok ? "success" : "warning", title: r.ok ? "Empresa trocada" : "Não foi possível trocar", description: r.mensagem });
        })
      }
    >
      Usar esta empresa
    </Button>
  );
}
