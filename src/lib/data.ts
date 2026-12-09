import "server-only";
import type { Categoria, Emprestimo, Livro, UsuarioEmpresa } from "./types";

// ===========================================================================
// Carregadores de dados das páginas internas.
//
// Convenção:
//   null  -> ainda NÃO integrado com o backend (a tela mostra "aguardando integração")
//   []    -> integrado, mas sem registros (a tela mostra o estado vazio normal)
//
// TODO (aula): troque cada `return null` pela chamada real. Exemplo:
//
//   import { apiFetch } from "./api";
//   import { getToken } from "./session";
//
//   export async function carregarLivros() {
//     const token = await getToken();
//     return apiFetch<Livro[]>("/livros", { token });
//   }
//
// Lembre: /livros, /categorias, /emprestimos e /usuarios exigem token COM empresa
// (o backend devolve 403 "Selecione uma empresa..." se faltar).
// ===========================================================================

// GET /livros  (filtros opcionais: ?categoriaId=&autor=&q=)
// Cada livro já vem com capaUrl, sinopse, isbn, editora... e categorias[] (N:N).
export async function carregarLivros(): Promise<Livro[] | null> {
  return null;
}

// GET /categorias
export async function carregarCategorias(): Promise<Categoria[] | null> {
  return null;
}

// GET /emprestimos  (admin vê todos; leitor vê só os próprios. Filtro: ?status=)
export async function carregarEmprestimos(): Promise<Emprestimo[] | null> {
  return null;
}

// GET /usuarios  (somente admin)
export async function carregarUsuarios(): Promise<UsuarioEmpresa[] | null> {
  return null;
}
