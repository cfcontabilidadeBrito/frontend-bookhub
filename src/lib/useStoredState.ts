"use client";

import { useCallback, useSyncExternalStore } from "react";

// Estado salvo no localStorage e sincronizado entre componentes/abas.
// useSyncExternalStore evita diferença entre o HTML do servidor e o do cliente.
const EVENTO = "bookhub-storage";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENTO, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENTO, callback);
  };
}

export function useStoredState<T extends string>(key: string, fallback: T) {
  const value = useSyncExternalStore(
    subscribe,
    () => (localStorage.getItem(key) as T | null) ?? fallback,
    () => fallback,
  );

  const setValue = useCallback(
    (next: T) => {
      localStorage.setItem(key, next);
      window.dispatchEvent(new Event(EVENTO));
    },
    [key],
  );

  return [value, setValue] as const;
}

export type Tema = "dark" | "light";

export function useTema() {
  const [tema, salvar] = useStoredState<Tema>("bookhub-theme", "dark");
  const setTema = useCallback(
    (t: Tema) => {
      document.documentElement.dataset.theme = t;
      salvar(t);
    },
    [salvar],
  );
  return [tema, setTema] as const;
}

export function useSidebarRecolhida() {
  const [estado, salvar] = useStoredState<"expanded" | "collapsed">("bookhub-sidebar", "expanded");
  const setRecolhida = useCallback(
    (recolhida: boolean) => {
      const v = recolhida ? "collapsed" : "expanded";
      if (recolhida) document.documentElement.dataset.sidebar = "collapsed";
      else delete document.documentElement.dataset.sidebar;
      salvar(v);
    },
    [salvar],
  );
  return [estado === "collapsed", setRecolhida] as const;
}
