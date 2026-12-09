import { IntegrationNotice } from "@/components/library/IntegrationNotice";
import { getUsuarioLogado } from "@/lib/auth";
import { carregarCategorias, carregarLivros } from "@/lib/data";
import { CategoriasView } from "./CategoriasView";

export default async function CategoriasPage() {
  const [categorias, livros, usuario] = await Promise.all([carregarCategorias(), carregarLivros(), getUsuarioLogado()]);
  return (
    <>
      {categorias === null && <IntegrationNotice endpoints={["GET /categorias"]} />}
      <CategoriasView categorias={categorias} livros={livros} isAdmin={usuario.empresaAtual?.papel === "admin"} />
    </>
  );
}
