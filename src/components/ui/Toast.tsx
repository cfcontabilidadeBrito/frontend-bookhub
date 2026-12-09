"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import styles from "./Toast.module.css";

type Tone = "success" | "error" | "warning" | "info";
type Toast = { id: number; tone: Tone; title: string; description?: string };

const ToastContext = createContext<(t: Omit<Toast, "id">) => void>(() => {});

const ICONS = { success: CheckCircle2, error: XCircle, warning: AlertTriangle, info: Info };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remover = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const mostrar = useCallback(
    (t: Omit<Toast, "id">) => {
      const id = Date.now() + Math.random();
      setToasts((lista) => [...lista, { ...t, id }]);
      setTimeout(() => remover(id), 5000);
    },
    [remover],
  );

  return (
    <ToastContext.Provider value={mostrar}>
      {children}
      <div className={styles.viewport} aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => {
            const Icon = ICONS[t.tone];
            return (
              <motion.div
                key={t.id}
                layout
                className={`${styles.toast} ${styles[t.tone]}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.18 }}
              >
                <Icon size={18} className={styles.icon} />
                <div className={styles.content}>
                  <strong>{t.title}</strong>
                  {t.description && <p>{t.description}</p>}
                </div>
                <button className={styles.close} onClick={() => remover(t.id)} aria-label="Fechar">
                  <X size={14} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
