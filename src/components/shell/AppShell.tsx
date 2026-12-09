"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useSidebarRecolhida } from "@/lib/useStoredState";
import type { MeResponse } from "@/lib/types";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import styles from "./AppShell.module.css";

export function AppShell({ usuario, children }: { usuario: MeResponse; children: ReactNode }) {
  const [recolhida, setRecolhida] = useSidebarRecolhida();
  const [mobileAberta, setMobileAberta] = useState(false);

  return (
    <div className={styles.shell}>
      <Sidebar
        empresa={usuario.empresaAtual}
        recolhida={recolhida}
        onToggleRecolhida={() => setRecolhida(!recolhida)}
        mobileAberta={mobileAberta}
        onNavegar={() => setMobileAberta(false)}
      />

      <AnimatePresence>
        {mobileAberta && (
          <motion.div
            className={styles.backdrop}
            onClick={() => setMobileAberta(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>

      <div className={styles.main}>
        <Header usuario={usuario} onAbrirMenu={() => setMobileAberta(true)} />
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
