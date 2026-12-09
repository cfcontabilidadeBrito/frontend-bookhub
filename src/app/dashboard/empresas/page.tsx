import { getUsuarioLogado } from "@/lib/auth";
import { EmpresasView } from "./EmpresasView";

// As empresas do usuário vêm no GET /auth/me; escritas via /empresas e /auth/empresa.
export default async function EmpresasPage() {
  const { empresas, empresaAtual } = await getUsuarioLogado();
  return <EmpresasView empresas={empresas} atualId={empresaAtual?.id ?? null} />;
}
