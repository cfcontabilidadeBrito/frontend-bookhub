"use server";

// ===========================================================================
// Server Actions de escrita. Todas devolvem { ok, mensagem } para o toast.
//
// Todas as rotas de escrita do backend estão integradas aqui.
// ===========================================================================

import { revalidatePath } from "next/cache";
import { apiFetch, ApiError } from "@/lib/api";
import { getToken, setToken } from "@/lib/session";
import type { EscolherEmpresaResponse, LivroExterno } from "@/lib/types";

export type AcaoResultado = { ok: boolean; mensagem: string };

// Mensagem da API (ApiError) vai para o toast da tela.
function falha(err: unknown): AcaoResultado {
  return { ok: false, mensagem: err instanceof ApiError ? err.message : "Erro inesperado." };
}

// FormData -> texto sem espaços, ou undefined se vazio (campo omitido do body).
function texto(formData: FormData, campo: string) {
  const v = formData.get(campo);
  return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined;
}

// FormData -> inteiro, ou undefined se vazio/inválido.
function inteiro(formData: FormData, campo: string) {
  const v = texto(formData, campo);
  if (v === undefined) return undefined;
  const n = Number(v);
  return Number.isInteger(n) ? n : undefined;
}

function revalidarAcervo() {
  revalidatePath("/dashboard", "layout");
}

// POST /livros  { titulo, autor, categoriaId, estoque, isbn?, capaUrl?, sinopse?, anoPublicacao?, categoriaIds? }  (admin)
export async function criarLivroAction(formData: FormData): Promise<AcaoResultado> {
  try {
    await apiFetch("/livros", {
      method: "POST",
      token: await getToken(),
      body: {
        titulo: texto(formData, "titulo") ?? "",
        autor: texto(formData, "autor"),
        categoriaId: inteiro(formData, "categoriaId") ?? null,
        estoque: inteiro(formData, "estoque") ?? 0,
        isbn: texto(formData, "isbn"),
        capaUrl: texto(formData, "capaUrl"),
        sinopse: texto(formData, "sinopse"),
        anoPublicacao: inteiro(formData, "anoPublicacao"),
      },
    });
    revalidarAcervo();
    return { ok: true, mensagem: "Livro cadastrado." };
  } catch (err) {
    return falha(err);
  }
}

// POST /livros/importar  { isbn, estoque, categoriaId?, categoriaIds? }  (admin)
// O backend busca capa, sinopse etc. na Open Library / Google Books.
export async function importarLivroAction(formData: FormData): Promise<AcaoResultado> {
  try {
    const categoriaId = inteiro(formData, "categoriaId");
    await apiFetch("/livros/importar", {
      method: "POST",
      token: await getToken(),
      body: {
        isbn: texto(formData, "isbn") ?? "",
        estoque: inteiro(formData, "estoque") ?? 0,
        ...(categoriaId !== undefined ? { categoriaIds: [categoriaId] } : {}),
      },
    });
    revalidarAcervo();
    return { ok: true, mensagem: "Livro importado." };
  } catch (err) {
    return falha(err);
  }
}

// POST /emprestimos  { obraId }  (somente leitor)
export async function criarEmprestimoAction(formData: FormData): Promise<AcaoResultado> {
  try {
    await apiFetch("/emprestimos", {
      method: "POST",
      token: await getToken(),
      body: { obraId: inteiro(formData, "obraId") },
    });
    revalidarAcervo();
    return { ok: true, mensagem: "Empréstimo registrado." };
  } catch (err) {
    return falha(err);
  }
}

// PATCH /emprestimos/:id/devolver  (dono do empréstimo ou admin)
export async function devolverEmprestimoAction(id: number): Promise<AcaoResultado> {
  try {
    await apiFetch(`/emprestimos/${id}/devolver`, { method: "PATCH", token: await getToken() });
    revalidarAcervo();
    return { ok: true, mensagem: "Livro devolvido." };
  } catch (err) {
    return falha(err);
  }
}

// POST /categorias  { nome }  (admin)
export async function criarCategoriaAction(formData: FormData): Promise<AcaoResultado> {
  try {
    await apiFetch("/categorias", {
      method: "POST",
      token: await getToken(),
      body: { nome: texto(formData, "nome") ?? "" },
    });
    revalidarAcervo();
    return { ok: true, mensagem: "Categoria criada." };
  } catch (err) {
    return falha(err);
  }
}

// PATCH /categorias/:id  { nome }  (admin)
export async function atualizarCategoriaAction(id: number, formData: FormData): Promise<AcaoResultado> {
  try {
    await apiFetch(`/categorias/${id}`, {
      method: "PATCH",
      token: await getToken(),
      body: { nome: texto(formData, "nome") ?? "" },
    });
    revalidarAcervo();
    return { ok: true, mensagem: "Categoria atualizada." };
  } catch (err) {
    return falha(err);
  }
}

// DELETE /categorias/:id  (admin) - os livros dela ficam sem categoria
export async function removerCategoriaAction(id: number): Promise<AcaoResultado> {
  try {
    await apiFetch(`/categorias/${id}`, { method: "DELETE", token: await getToken() });
    revalidarAcervo();
    return { ok: true, mensagem: "Categoria removida." };
  } catch (err) {
    return falha(err);
  }
}

// PATCH /livros/:id  (admin) - o form de edição sempre envia todos os campos.
// Campo vazio vira null para LIMPAR o valor no banco.
export async function atualizarLivroAction(id: number, formData: FormData): Promise<AcaoResultado> {
  try {
    await apiFetch(`/livros/${id}`, {
      method: "PATCH",
      token: await getToken(),
      body: {
        titulo: texto(formData, "titulo") ?? "",
        autor: texto(formData, "autor") ?? null,
        categoriaId: inteiro(formData, "categoriaId") ?? null,
        estoque: inteiro(formData, "estoque") ?? 0,
        isbn: texto(formData, "isbn") ?? null,
        capaUrl: texto(formData, "capaUrl") ?? null,
        sinopse: texto(formData, "sinopse") ?? null,
        anoPublicacao: inteiro(formData, "anoPublicacao") ?? null,
      },
    });
    revalidarAcervo();
    return { ok: true, mensagem: "Livro atualizado." };
  } catch (err) {
    return falha(err);
  }
}

// DELETE /livros/:id  (admin) - 409 se já houver empréstimos
export async function removerLivroAction(id: number): Promise<AcaoResultado> {
  try {
    await apiFetch(`/livros/${id}`, { method: "DELETE", token: await getToken() });
    revalidarAcervo();
    return { ok: true, mensagem: "Livro removido." };
  } catch (err) {
    return falha(err);
  }
}

// GET /livros/externo/:isbn - pré-visualiza sem gravar
export async function consultarLivroExternoAction(
  isbn: string,
): Promise<{ ok: true; livro: LivroExterno } | { ok: false; mensagem: string }> {
  try {
    const livro = await apiFetch<LivroExterno>(`/livros/externo/${encodeURIComponent(isbn.trim())}`, {
      token: await getToken(),
    });
    return { ok: true, livro };
  } catch (err) {
    return { ok: false, mensagem: falha(err).mensagem };
  }
}

// POST /usuarios  { nome, email, senha, papel }  (admin)
export async function criarUsuarioAction(formData: FormData): Promise<AcaoResultado> {
  try {
    // Senha lida sem trim() para não alterar o que o usuário digitou.
    const senha = formData.get("senha");
    await apiFetch("/usuarios", {
      method: "POST",
      token: await getToken(),
      body: {
        nome: texto(formData, "nome"),
        email: texto(formData, "email") ?? "",
        senha: typeof senha === "string" && senha !== "" ? senha : undefined,
        papel: texto(formData, "papel") ?? "leitor",
      },
    });
    revalidarAcervo();
    return { ok: true, mensagem: "Usuário criado." };
  } catch (err) {
    return falha(err);
  }
}

// PATCH /usuarios/:id  { papel }  (admin)
export async function alterarPapelUsuarioAction(id: number, papel: "admin" | "leitor"): Promise<AcaoResultado> {
  try {
    await apiFetch(`/usuarios/${id}`, { method: "PATCH", token: await getToken(), body: { papel } });
    revalidarAcervo();
    return { ok: true, mensagem: "Papel atualizado." };
  } catch (err) {
    return falha(err);
  }
}

// PATCH /usuarios/:id/ativar | /inativar  (admin)
export async function alterarStatusUsuarioAction(id: number, ativo: boolean): Promise<AcaoResultado> {
  try {
    await apiFetch(`/usuarios/${id}/${ativo ? "ativar" : "inativar"}`, { method: "PATCH", token: await getToken() });
    revalidarAcervo();
    return { ok: true, mensagem: ativo ? "Usuário ativado." : "Usuário inativado." };
  } catch (err) {
    return falha(err);
  }
}

// POST /empresas  { nome, cnpj? }  - quem cria vira admin
export async function criarEmpresaAction(formData: FormData): Promise<AcaoResultado> {
  try {
    await apiFetch("/empresas", {
      method: "POST",
      token: await getToken(),
      body: { nome: texto(formData, "nome") ?? "", cnpj: texto(formData, "cnpj") },
    });
    revalidarAcervo();
    return { ok: true, mensagem: "Empresa criada." };
  } catch (err) {
    return falha(err);
  }
}

// PATCH /empresas/:id  { nome, cnpj }  (admin da empresa)
export async function atualizarEmpresaAction(id: number, formData: FormData): Promise<AcaoResultado> {
  try {
    await apiFetch(`/empresas/${id}`, {
      method: "PATCH",
      token: await getToken(),
      body: { nome: texto(formData, "nome") ?? "", cnpj: texto(formData, "cnpj") ?? null },
    });
    revalidarAcervo();
    return { ok: true, mensagem: "Empresa atualizada." };
  } catch (err) {
    return falha(err);
  }
}

// PATCH /empresas/:id/ativar | /inativar  (admin da empresa)
export async function alterarStatusEmpresaAction(id: number, ativo: boolean): Promise<AcaoResultado> {
  try {
    await apiFetch(`/empresas/${id}/${ativo ? "ativar" : "inativar"}`, { method: "PATCH", token: await getToken() });
    revalidarAcervo();
    return { ok: true, mensagem: ativo ? "Empresa ativada." : "Empresa inativada." };
  } catch (err) {
    return falha(err);
  }
}

// DELETE /empresas/:id  (admin da empresa) - 409 se tiver dados; use inativar
export async function removerEmpresaAction(id: number): Promise<AcaoResultado> {
  try {
    await apiFetch(`/empresas/${id}`, { method: "DELETE", token: await getToken() });
    revalidarAcervo();
    return { ok: true, mensagem: "Empresa removida." };
  } catch (err) {
    return falha(err);
  }
}

// POST /auth/empresa  { empresaId } - troca a empresa atual (token novo)
export async function usarEmpresaAction(empresaId: number): Promise<AcaoResultado> {
  try {
    const data = await apiFetch<EscolherEmpresaResponse>("/auth/empresa", {
      method: "POST",
      token: await getToken(),
      body: { empresaId },
    });
    await setToken(data.token);
    revalidarAcervo();
    return { ok: true, mensagem: `Empresa atual: ${data.empresa.nome}.` };
  } catch (err) {
    return falha(err);
  }
}
