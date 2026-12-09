import { Building2 } from "lucide-react";
import { PageHeader } from "@/components/library/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, Td, Th } from "@/components/ui/Table";
import { getUsuarioLogado } from "@/lib/auth";

// Dados REAIS: as empresas do usuário já vêm no GET /auth/me.
// TODO (aula): criar/editar/inativar via POST/PATCH /empresas.
export default async function EmpresasPage() {
  const { empresas, empresaAtual } = await getUsuarioLogado();

  return (
    <>
      <PageHeader title="Empresas" description="Empresas às quais você tem acesso." />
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
              </tr>
            </thead>
            <tbody>
              {empresas.map((e) => (
                <tr key={e.id}>
                  <Td>
                    <strong>{e.nome}</strong>{" "}
                    {empresaAtual?.id === e.id && <Badge tone="primary">Atual</Badge>}
                  </Td>
                  <Td label="CNPJ" className="tabular">{e.cnpj}</Td>
                  <Td label="Seu papel">{e.papel === "admin" ? "Administrador" : "Leitor"}</Td>
                  <Td label="Status">
                    <Badge tone={e.ativo && e.vinculoAtivo ? "success" : "neutral"}>
                      {e.ativo && e.vinculoAtivo ? "Ativa" : "Inativa"}
                    </Badge>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  );
}
