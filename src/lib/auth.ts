import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { apiFetch, ApiError } from "./api";
import { getToken } from "./session";
import type { MeResponse } from "./types";

// Busca o usuário logado (GET /auth/me) e valida o token no backend.
// cache() evita chamar a API duas vezes na mesma requisição (layout + page).
export const getUsuarioLogado = cache(async (): Promise<MeResponse> => {
  const token = await getToken();
  if (!token) redirect("/login");

  try {
    return await apiFetch<MeResponse>("/auth/me", { token });
  } catch (err) {
    // 401 = token inválido ou expirado -> volta para o login
    if (err instanceof ApiError && err.status === 401) redirect("/login");
    throw err;
  }
});
