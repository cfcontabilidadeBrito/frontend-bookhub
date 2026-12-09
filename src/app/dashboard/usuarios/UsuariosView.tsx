"use client";

import { useState, useTransition } from "react";
import { Plus, Users } from "lucide-react";
import { alterarPapelUsuarioAction, alterarStatusUsuarioAction, criarUsuarioAction } from "@/app/dashboard/actions";
import { ActionFormModal } from "@/components/library/ActionFormModal";
import { PageHeader } from "@/components/library/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, Input, Select } from "@/components/ui/Form";
import { Table, Td, Th } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { ConfirmAction } from "@/components/library/ConfirmAction";
import { formatarData, iniciais } from "@/lib/format";
import type { UsuarioEmpresa } from "@/lib/types";
import styles from "../listas.module.css";

export function UsuariosView({ usuarios, meuId }: { usuarios: UsuarioEmpresa[] | null; meuId: number }) {
  const [modal, setModal] = useState(false);

  return (
    <>
      <PageHeader
        title="Usuários"
        description="Pessoas com acesso à empresa atual e seus papéis."
        actions={<Button onClick={() => setModal(true)}><Plus size={16} /> Novo usuário</Button>}
      />

      <Card padded={false}>
        {!usuarios || usuarios.length === 0 ? (
          <EmptyState
            icon={<Users size={22} />}
            title={usuarios === null ? "Usuários aguardando integração" : "Nenhum usuário"}
            description={usuarios === null ? <>Conecte <code>GET /usuarios</code> (somente admin).</> : "Convide o primeiro usuário."}
          />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Usuário</Th>
                <Th>Papel</Th>
                <Th>Vinculado em</Th>
                <Th>Status</Th>
                <Th align="right">Ações</Th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <Td>
                    <span className={styles.livroCell}>
                      <Badge>{iniciais(u.nome)}</Badge>
                      <span>
                        <strong>{u.nome}</strong>
                        <span>{u.email}</span>
                      </span>
                    </span>
                  </Td>
                  <Td label="Papel">
                    <Badge tone={u.papel === "admin" ? "primary" : "neutral"}>{u.papel === "admin" ? "Administrador" : "Leitor"}</Badge>
                  </Td>
                  <Td label="Vinculado em" className="tabular">{formatarData(u.vinculadoEm)}</Td>
                  <Td label="Status">
                    <Badge tone={u.ativo ? "success" : "neutral"}>{u.ativo ? "Ativo" : "Inativo"}</Badge>
                  </Td>
                  <Td label="Ações" align="right">
                    {u.id === meuId ? (
                      <span className={styles.sub}>Você</span>
                    ) : (
                      <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
                        <TrocarPapel usuario={u} />
                        <ConfirmAction
                          label={u.ativo ? "Inativar" : "Ativar"}
                          title={u.ativo ? "Inativar usuário" : "Ativar usuário"}
                          description={
                            u.ativo
                              ? `${u.nome} perderá o acesso a esta empresa.`
                              : `${u.nome} voltará a ter acesso a esta empresa.`
                          }
                          confirmLabel={u.ativo ? "Inativar" : "Ativar"}
                          danger={u.ativo}
                          action={() => alterarStatusUsuarioAction(u.id, !u.ativo)}
                        />
                      </span>
                    )}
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
        title="Novo usuário"
        description="O usuário é vinculado à empresa atual."
        submitLabel="Criar usuário"
        action={criarUsuarioAction}
      >
        <Field label="Nome">
          <Input name="nome" required autoFocus />
        </Field>
        <Field label="Email">
          <Input name="email" type="email" required />
        </Field>
        <div className={styles.formGrid}>
          <Field label="Senha inicial">
            <Input name="senha" type="password" required minLength={6} />
          </Field>
          <Field label="Papel">
            <Select name="papel" defaultValue="leitor">
              <option value="leitor">Leitor</option>
              <option value="admin">Administrador</option>
            </Select>
          </Field>
        </div>
      </ActionFormModal>
    </>
  );
}

// PATCH /usuarios/:id  { papel }
function TrocarPapel({ usuario }: { usuario: UsuarioEmpresa }) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();

  return (
    <Select
      aria-label={`Papel de ${usuario.nome}`}
      value={usuario.papel}
      disabled={pending}
      onChange={(e) => {
        const papel = e.target.value as "admin" | "leitor";
        startTransition(async () => {
          const r = await alterarPapelUsuarioAction(usuario.id, papel);
          toast({ tone: r.ok ? "success" : "warning", title: r.ok ? "Pronto" : "Não foi possível alterar", description: r.mensagem });
        });
      }}
    >
      <option value="leitor">Leitor</option>
      <option value="admin">Administrador</option>
    </Select>
  );
}
