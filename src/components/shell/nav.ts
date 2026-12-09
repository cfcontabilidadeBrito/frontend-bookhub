import {
  BookCopy,
  Building2,
  History,
  LayoutDashboard,
  Repeat,
  Settings,
  Tags,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; somenteAdmin?: boolean };

export const NAV_PRINCIPAL: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/livros", label: "Acervo de livros", icon: BookCopy },
  { href: "/dashboard/emprestimos", label: "Empréstimos", icon: Repeat },
  { href: "/dashboard/usuarios", label: "Usuários", icon: Users, somenteAdmin: true },
  { href: "/dashboard/categorias", label: "Categorias", icon: Tags },
  { href: "/dashboard/historico", label: "Histórico", icon: History },
];

export const NAV_SECUNDARIA: NavItem[] = [
  { href: "/dashboard/empresas", label: "Empresas", icon: Building2 },
  { href: "/dashboard/configuracoes", label: "Configurações", icon: Settings },
];

const TODOS = [...NAV_PRINCIPAL, ...NAV_SECUNDARIA];

export function itemAtivo(pathname: string, href: string) {
  return href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export function paginaAtual(pathname: string) {
  // o item mais específico que casa com a URL
  return [...TODOS].sort((a, b) => b.href.length - a.href.length).find((i) => itemAtivo(pathname, i.href));
}
