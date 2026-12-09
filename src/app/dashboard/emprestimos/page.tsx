import { IntegrationNotice } from "@/components/library/IntegrationNotice";
import { carregarEmprestimos, carregarLivros } from "@/lib/data";
import { EmprestimosView } from "./EmprestimosView";

export default async function EmprestimosPage() {
  const [emprestimos, livros] = await Promise.all([carregarEmprestimos(), carregarLivros()]);

  return (
    <>
      {emprestimos === null && <IntegrationNotice endpoints={["GET /emprestimos"]} />}
      <EmprestimosView emprestimos={emprestimos} livros={livros} />
    </>
  );
}
