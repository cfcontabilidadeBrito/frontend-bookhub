"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Tooltip } from "@/components/ui/Tooltip";
import type { Empresa } from "@/lib/types";
import { Logo } from "./Logo";
import { NAV_PRINCIPAL, NAV_SECUNDARIA, itemAtivo, type NavItem } from "./nav";
import styles from "./Sidebar.module.css";

type Props = {
  empresa: Empresa | null;
  recolhida: boolean;
  onToggleRecolhida: () => void;
  mobileAberta: boolean;
  onNavegar: () => void;
};

export function Sidebar({ empresa, recolhida, onToggleRecolhida, mobileAberta, onNavegar }: Props) {
  const pathname = usePathname();
  const isAdmin = empresa?.papel === "admin";
  const visivel = (i: NavItem) => !i.somenteAdmin || isAdmin;

  const renderItem = ({ href, label, icon: Icon }: NavItem) => {
    const ativo = itemAtivo(pathname, href);
    return (
      <li key={href}>
        <Tooltip content={label} side="right" disabled={!recolhida}>
          <Link
            href={href}
            className={`${styles.item} ${ativo ? styles.ativo : ""}`}
            aria-current={ativo ? "page" : undefined}
            onClick={onNavegar}
          >
            <Icon size={18} />
            <span className={styles.label}>{label}</span>
          </Link>
        </Tooltip>
      </li>
    );
  };

  return (
    <aside className={`${styles.sidebar} ${mobileAberta ? styles.mobileAberta : ""}`} aria-label="Navegação principal">
      <div className={styles.topo}>
        <Link href="/dashboard" className={styles.logo} onClick={onNavegar}>
          <Logo compact={recolhida} />
        </Link>
      </div>

      {empresa && (
        <div className={styles.empresa}>
          <span className={styles.empresaLabel}>Empresa</span>
          <span className={styles.empresaNome}>{empresa.nome}</span>
        </div>
      )}

      <nav className={styles.nav}>
        <ul>{NAV_PRINCIPAL.filter(visivel).map(renderItem)}</ul>
        <ul className={styles.secundaria}>{NAV_SECUNDARIA.map(renderItem)}</ul>
      </nav>

      <button className={styles.recolher} onClick={onToggleRecolhida} aria-label={recolhida ? "Expandir menu" : "Recolher menu"}>
        {recolhida ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        <span className={styles.label}>Recolher menu</span>
      </button>
    </aside>
  );
}
