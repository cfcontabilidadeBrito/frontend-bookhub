import { redirect } from "next/navigation";
import { IntegrationNotice } from "@/components/library/IntegrationNotice";
import { getUsuarioLogado } from "@/lib/auth";
import { carregarUsuarios } from "@/lib/data";
import { UsuariosView } from "./UsuariosView";

export default async function UsuariosPage() {
  const eu = await getUsuarioLogado();
  // Rota só de admin: leitor recebe 403 do backend, então nem chamamos.
  if (eu.empresaAtual?.papel !== "admin") redirect("/dashboard");
  const usuarios = await carregarUsuarios();
  return (
    <>
      {usuarios === null && <IntegrationNotice endpoints={["GET /usuarios"]} />}
      <UsuariosView usuarios={usuarios} meuId={eu.id} />
    </>
  );
}
