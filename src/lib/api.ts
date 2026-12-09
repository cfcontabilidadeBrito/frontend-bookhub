import "server-only";

// Cliente HTTP do backend. Roda APENAS no servidor do Next.
// Por quê?
//  1. O backend não tem CORS: o navegador não pode chamá-lo de outra porta,
//     mas o servidor do Next pode (CORS é uma regra do browser).
//  2. O token fica num cookie httpOnly, invisível ao JavaScript do navegador.

const API_URL = process.env.API_URL ?? "http://localhost:3000";

// Erro padronizado: o backend sempre responde { erro: "mensagem" }
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

type Options = Omit<RequestInit, "body"> & {
  token?: string;
  body?: unknown; // objeto JS; convertemos para JSON aqui
};

export async function apiFetch<T>(path: string, options: Options = {}): Promise<T> {
  const { token, body, headers, ...rest } = options;

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...rest,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // Backend desligado / URL errada
    throw new ApiError(503, "Não foi possível conectar à API. O backend está rodando?");
  }

  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(res.status, data?.erro ?? `Erro ${res.status}`);
  }

  return data as T;
}
