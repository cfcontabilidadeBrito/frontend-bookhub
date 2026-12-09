"use client";

import { Moon, Sun } from "lucide-react";
import { useTema } from "@/lib/useStoredState";
import { Button } from "@/components/ui/Button";
import { Tooltip } from "@/components/ui/Tooltip";

export function ThemeToggle() {
  const [tema, setTema] = useTema();
  const proximo = tema === "dark" ? "light" : "dark";
  const label = tema === "dark" ? "Ativar modo claro" : "Ativar modo escuro";

  return (
    <Tooltip content={label} side="bottom" align="end">
      <Button variant="ghost" iconOnly onClick={() => setTema(proximo)} aria-label={label}>
        {tema === "dark" ? <Sun size={18} /> : <Moon size={18} />}
      </Button>
    </Tooltip>
  );
}
