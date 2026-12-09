"use server";

// ===========================================================================
// Server Actions de escrita. Todas devolvem { ok, mensagem } para o toast.
//
// TODO (aula): implementar cada uma. Modelo:
//
//   import { revalidatePath } from "next/cache";
//   import { apiFetch, ApiError } from "@/lib/api";
//   import { getToken } from "@/lib/session";
//
//   export async function criarLivroAction(formData: FormData) {
//     try {
//       await apiFetch("/livros", {
//         method: "POST",
//         token: await getToken(),
//         body: {
//           titulo: formData.get("titulo"),
//           autor: formData.get("autor"),
//           categoriaId: Number(formData.get("categoriaId")) || null,
//           estoque: Number(formData.get("estoque")),
//         },
//       });
//       revalidatePath("/dashboard/livros"); // recarrega a lista
//       return { ok: true, mensagem: "Livro cadastrado." };
//     } catch (err) {
//       return { ok: false, mensagem: err instanceof ApiError ? err.message : "Erro inesperado." };
//     }
//   }
// ===========================================================================

export type AcaoResultado = { ok: boolean; mensagem: string };

function pendente(endpoint: string): AcaoResultado {
  return { ok: false, mensagem: `Integração pendente: ${endpoint}` };
}

// POST /livros  { titulo, autor, categoriaId, estoque, isbn?, capaUrl?, sinopse?, anoPublicacao?, categoriaIds? }  (admin)
export async function criarLivroAction(_formData: FormData): Promise<AcaoResultado> {
  return pendente("POST /livros");
}

// POST /livros/importar  { isbn, estoque, categoriaId?, categoriaIds? }  (admin)
// O backend busca capa, sinopse etc. na Open Library / Google Books.
// Atenção: FormData devolve texto -> converta estoque e categoriaId com Number().
export async function importarLivroAction(_formData: FormData): Promise<AcaoResultado> {
  return pendente("POST /livros/importar");
}

// POST /emprestimos  { obraId }  (somente leitor)
export async function criarEmprestimoAction(_formData: FormData): Promise<AcaoResultado> {
  return pendente("POST /emprestimos");
}

// PATCH /emprestimos/:id/devolver  (dono do empréstimo ou admin)
export async function devolverEmprestimoAction(_id: number): Promise<AcaoResultado> {
  return pendente("PATCH /emprestimos/:id/devolver");
}

// POST /categorias  { nome }  (admin)
export async function criarCategoriaAction(_formData: FormData): Promise<AcaoResultado> {
  return pendente("POST /categorias");
}

// POST /usuarios  { nome, email, senha, papel }  (admin)
export async function criarUsuarioAction(_formData: FormData): Promise<AcaoResultado> {
  return pendente("POST /usuarios");
}
