import { IntegrationNotice } from "@/components/library/IntegrationNotice";
import { carregarUsuarios } from "@/lib/data";
import { UsuariosView } from "./UsuariosView";

export default async function UsuariosPage() {
  const usuarios = await carregarUsuarios();
  return (
    <>
      {usuarios === null && <IntegrationNotice endpoints={["GET /usuarios"]} />}
      <UsuariosView usuarios={usuarios} />
    </>
  );
}
