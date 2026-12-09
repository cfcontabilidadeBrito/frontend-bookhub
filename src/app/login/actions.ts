"use server";

import { redirect } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import { getToken, setToken, clearToken } from "@/lib/session";
import type { Empresa, EscolherEmpresaResponse, LoginResponse } from "@/lib/types";

// Estado que o formulário recebe de volta (useActionState)
export type LoginState = {
  erro?: string;
  step: "login" | "empresa";
  nome?: string;
  empresas?: Empresa[];
};

function mensagem(err: unknown) {
  return err instanceof ApiError ? err.message : "Erro inesperado. Tente novamente.";
}

// Etapa 1: POST /auth/login
export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");

  if (!email || !senha) {
    return { step: "login", erro: "Informe email e senha." };
  }

  let data: LoginResponse;
  try {
    data = await apiFetch<LoginResponse>("/auth/login", {
      method: "POST",
      body: { email, senha },
    });
  } catch (err) {
    return { step: "login", erro: mensagem(err) };
  }

  // Guardamos o token num cookie httpOnly (nunca no localStorage)
  await setToken(data.token);

  if (data.precisaEscolherEmpresa) {
    // Usuário com várias empresas: o token ainda não tem empresa vinculada
    return { step: "empresa", nome: data.usuario.nome, empresas: data.empresas };
  }

  // redirect() lança uma exceção especial: deve ficar FORA do try/catch
  redirect("/dashboard");
}

// Etapa 2 (opcional): POST /auth/empresa -> devolve um NOVO token com a empresa
export async function escolherEmpresaAction(prev: LoginState, formData: FormData): Promise<LoginState> {
  const empresaId = Number(formData.get("empresaId")); // backend exige número
  const token = await getToken();

  if (!token) return { step: "login", erro: "Sessão expirada. Faça login novamente." };

  try {
    const data = await apiFetch<EscolherEmpresaResponse>("/auth/empresa", {
      method: "POST",
      token,
      body: { empresaId },
    });
    await setToken(data.token);
  } catch (err) {
    return { ...prev, erro: mensagem(err) };
  }

  redirect("/dashboard");
}

export async function logoutAction() {
  // JWT é stateless: não há rota de logout no backend, basta apagar o cookie
  await clearToken();
  redirect("/");
}
