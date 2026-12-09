"use server";

import { apiFetch } from "@/lib/api";

// Mesma chamada, mas feita pelo SERVIDOR do Next.
// Servidor -> servidor não tem CORS: CORS é uma regra do navegador.
export async function chamarPeloServidor() {
  try {
    const data = await apiFetch<unknown>("/");
    return { ok: true, resultado: JSON.stringify(data) };
  } catch (err) {
    return { ok: false, resultado: (err as Error).message };
  }
}
