import { NextResponse, type NextRequest } from "next/server";

// Proxy (antigo "middleware" no Next <= 15) roda ANTES da página renderizar.
// Aqui fazemos só uma checagem otimista: existe cookie de token?
// A validação real do JWT acontece no backend (GET /auth/me no dashboard).

const TOKEN_COOKIE = "bookhub_token";

export function proxy(request: NextRequest) {
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/dashboard") && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
