import { AppShell } from "@/components/shell/AppShell";
import { getUsuarioLogado } from "@/lib/auth";

// Valida o token no backend (GET /auth/me) e monta o shell autenticado.
export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const usuario = await getUsuarioLogado();
  return <AppShell usuario={usuario}>{children}</AppShell>;
}
