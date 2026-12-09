import { History } from "lucide-react";
import { EmprestimosTable } from "@/components/library/EmprestimosTable";
import { IntegrationNotice } from "@/components/library/IntegrationNotice";
import { PageHeader } from "@/components/library/PageHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { carregarEmprestimos } from "@/lib/data";

// O backend não tem rota de histórico: usamos os empréstimos já devolvidos.
export default async function HistoricoPage() {
  const emprestimos = await carregarEmprestimos();
  const devolvidos = emprestimos
    ?.filter((e) => e.status === "devolvido")
    .sort((a, b) => (b.devolvidoEm ?? "").localeCompare(a.devolvidoEm ?? ""));

  return (
    <>
      {emprestimos === null && <IntegrationNotice endpoints={["GET /emprestimos?status=devolvido"]} />}
      <PageHeader title="Histórico" description="Empréstimos concluídos e devolvidos." />
      <Card padded={false}>
        {devolvidos && devolvidos.length > 0 ? (
          <EmprestimosTable emprestimos={devolvidos} />
        ) : (
          <EmptyState
            icon={<History size={22} />}
            title={emprestimos === null ? "Histórico aguardando integração" : "Nenhuma devolução registrada"}
            description={emprestimos === null ? <>Conecte <code>GET /emprestimos</code>.</> : "As devoluções aparecerão aqui."}
          />
        )}
      </Card>
    </>
  );
}
