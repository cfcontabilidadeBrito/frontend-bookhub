"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, ChevronRight, LogOut, Menu, Search, Settings, UserRound } from "lucide-react";
import { logoutAction } from "@/app/login/actions";
import { Button } from "@/components/ui/Button";
import { Dropdown, DropdownItem, DropdownLabel, DropdownSeparator } from "@/components/ui/Dropdown";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Form";
import { Tooltip } from "@/components/ui/Tooltip";
import { iniciais } from "@/lib/format";
import type { MeResponse } from "@/lib/types";
import { paginaAtual } from "./nav";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./Header.module.css";

export function Header({ usuario, onAbrirMenu }: { usuario: MeResponse; onAbrirMenu: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [busca, setBusca] = useState("");
  const pagina = paginaAtual(pathname);

  function buscar(e: React.FormEvent) {
    e.preventDefault();
    const q = busca.trim();
    router.push(q ? `/dashboard/livros?q=${encodeURIComponent(q)}` : "/dashboard/livros");
  }

  return (
    <header className={styles.header}>
      <Button variant="ghost" iconOnly className={styles.menu} onClick={onAbrirMenu} aria-label="Abrir menu">
        <Menu size={20} />
      </Button>

      <div className={styles.titulo}>
        {pagina && pagina.href !== "/dashboard" && (
          <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
            <Link href="/dashboard">Dashboard</Link>
            <ChevronRight size={14} />
          </nav>
        )}
        <h1>{pagina?.label ?? "BookHub"}</h1>
      </div>

      <form className={styles.busca} onSubmit={buscar} role="search">
        <Input
          icon={<Search size={16} />}
          placeholder="Buscar livros por título ou autor"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          aria-label="Buscar no acervo"
        />
      </form>

      <div className={styles.acoes}>
        <Dropdown
          width={300}
          trigger={({ toggle }) => (
            <Tooltip content="Notificações" side="bottom" align="end">
              <Button variant="ghost" iconOnly onClick={toggle} aria-label="Notificações">
                <Bell size={18} />
              </Button>
            </Tooltip>
          )}
        >
          <DropdownLabel>Notificações</DropdownLabel>
          {/* TODO: o backend ainda não tem notificações */}
          <EmptyState compact icon={<Bell size={20} />} title="Tudo em dia" description="Nenhuma notificação por enquanto." />
        </Dropdown>

        <ThemeToggle />

        <Dropdown
          width={240}
          trigger={({ toggle, open }) => (
            <button className={styles.avatarBtn} onClick={toggle} aria-expanded={open} aria-label="Menu do usuário">
              <span className={styles.avatar}>{iniciais(usuario.nome)}</span>
            </button>
          )}
        >
          {(close) => (
            <>
              <div className={styles.userInfo}>
                <strong>{usuario.nome}</strong>
                <span>{usuario.email}</span>
              </div>
              <DropdownSeparator />
              <DropdownItem icon={<UserRound size={16} />} onClick={() => { close(); router.push("/dashboard/configuracoes"); }}>
                Minha conta
              </DropdownItem>
              <DropdownItem icon={<Settings size={16} />} onClick={() => { close(); router.push("/dashboard/configuracoes"); }}>
                Configurações
              </DropdownItem>
              <DropdownSeparator />
              <form action={logoutAction}>
                <DropdownItem type="submit" danger icon={<LogOut size={16} />}>
                  Sair
                </DropdownItem>
              </form>
            </>
          )}
        </Dropdown>
      </div>
    </header>
  );
}
