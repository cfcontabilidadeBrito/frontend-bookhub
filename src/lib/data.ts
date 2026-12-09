import "server-only";
import { apiFetch } from "./api";
import { getToken } from "./session";
import type { Categoria, Emprestimo, Livro, UsuarioEmpresa } from "./types";

// ===========================================================================
// Carregadores de dados das páginas internas.
//
// Todas as rotas abaixo exigem token COM empresa (o backend devolve 403
// "Selecione uma empresa..." se faltar). Erros de API (ApiError) sobem para
// o error boundary do Next.
// ===========================================================================

async function get<T>(path: string): Promise<T> {
  const token = await getToken();
  return apiFetch<T>(path, { token });
}

// GET /livros  (filtros opcionais: ?categoriaId=&autor=&q=)
// Cada livro já vem com capaUrl, sinopse, isbn, editora... e categorias[] (N:N).
export async function carregarLivros(): Promise<Livro[] | null> {
  return get<Livro[]>("/livros");
}

// GET /categorias
export async function carregarCategorias(): Promise<Categoria[] | null> {
  return get<Categoria[]>("/categorias");
}

// GET /emprestimos  (admin vê todos; leitor vê só os próprios. Filtro: ?status=)
export async function carregarEmprestimos(): Promise<Emprestimo[] | null> {
  return get<Emprestimo[]>("/emprestimos");
}

// GET /usuarios  (somente admin)
export async function carregarUsuarios(): Promise<UsuarioEmpresa[] | null> {
  return get<UsuarioEmpresa[]>("/usuarios");
}
