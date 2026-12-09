"use client";

import { Moon, Sun } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { useSidebarRecolhida, useTema, type Tema } from "@/lib/useStoredState";
import styles from "./configuracoes.module.css";

const TEMAS: { id: Tema; label: string; icon: typeof Sun }[] = [
  { id: "dark", label: "Escuro", icon: Moon },
  { id: "light", label: "Claro", icon: Sun },
];

export function Preferencias() {
  const [tema, setTema] = useTema();
  const [recolhida, setRecolhida] = useSidebarRecolhida();

  return (
    <Card>
      <CardHeader title="Aparência" description="Salvo neste navegador (localStorage)." />
      <div className={styles.opcoes} role="radiogroup" aria-label="Tema">
        {TEMAS.map(({ id, label, icon: Icon }) => (
          <button key={id} role="radio" aria-checked={tema === id} className={styles.opcao} onClick={() => setTema(id)}>
            <span className={styles.preview} data-preview={id} />
            <span className={styles.opcaoLabel}><Icon size={15} /> {label}</span>
          </button>
        ))}
      </div>

      <div className={styles.linha}>
        <div>
          <strong>Menu lateral recolhido</strong>
          <p className="muted">Mostra apenas os ícones no desktop.</p>
        </div>
        <button
          role="switch"
          aria-checked={recolhida}
          className={styles.switch}
          onClick={() => setRecolhida(!recolhida)}
          aria-label="Recolher menu lateral"
        />
      </div>
    </Card>
  );
}
