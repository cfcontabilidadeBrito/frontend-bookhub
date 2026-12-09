import "server-only";
import { cookies } from "next/headers";

// Nome do cookie que guarda o JWT devolvido pelo backend.
export const TOKEN_COOKIE = "bookhub_token";

export async function getToken() {
  return (await cookies()).get(TOKEN_COOKIE)?.value;
}

// Só pode ser chamado em Server Actions ou Route Handlers.
export async function setToken(token: string) {
  (await cookies()).set(TOKEN_COOKIE, token, {
    httpOnly: true, // JS do navegador não lê -> protege contra XSS
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24, // 1 dia, igual ao JWT_EXPIRES_IN do backend
  });
}

export async function clearToken() {
  (await cookies()).delete(TOKEN_COOKIE);
}
