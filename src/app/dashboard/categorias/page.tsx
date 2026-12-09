import { IntegrationNotice } from "@/components/library/IntegrationNotice";
import { carregarCategorias, carregarLivros } from "@/lib/data";
import { CategoriasView } from "./CategoriasView";

export default async function CategoriasPage() {
  const [categorias, livros] = await Promise.all([carregarCategorias(), carregarLivros()]);
  return (
    <>
      {categorias === null && <IntegrationNotice endpoints={["GET /categorias"]} />}
      <CategoriasView categorias={categorias} livros={livros} />
    </>
  );
}
