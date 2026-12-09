import { IntegrationNotice } from "@/components/library/IntegrationNotice";
import { carregarCategorias, carregarLivros } from "@/lib/data";
import { LivrosCatalogo } from "./LivrosCatalogo";

export default async function LivrosPage({ searchParams }: PageProps<"/dashboard/livros">) {
  const { q } = await searchParams; // vem da busca do header (?q=)
  const busca = typeof q === "string" ? q : "";
  const [livros, categorias] = await Promise.all([carregarLivros(), carregarCategorias()]);

  return (
    <>
      {livros === null && <IntegrationNotice endpoints={["GET /livros", "GET /categorias"]} />}
      {/* key: remonta o catálogo quando a busca do header muda */}
      <LivrosCatalogo key={busca} livros={livros} categorias={categorias} buscaInicial={busca} />
    </>
  );
}
