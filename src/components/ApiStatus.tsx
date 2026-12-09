"use client";

import { useEffect, useState } from "react";
import styles from "./ApiStatus.module.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

type Status = "carregando" | "online" | "offline";

// Client Component: o fetch sai do NAVEGADOR direto para a API.
// Como a página (localhost:3001) e a API (localhost:3000) têm origens diferentes,
// essa chamada só funciona porque o backend responde com
// Access-Control-Allow-Origin: http://localhost:3001 (pacote cors).
// Tire a origem de CORS_ORIGINS no backend e veja o erro no console do navegador.
export function ApiStatus() {
  const [status, setStatus] = useState<Status>("carregando");

  useEffect(() => {
    fetch(`${API_URL}/`)
      .then((res) => res.json())
      .then((data) => setStatus(data.status === "ok" ? "online" : "offline"))
      // Bloqueio de CORS e API desligada geram o MESMO erro no JS (TypeError),
      // por segurança o navegador não diz o motivo. Veja o console/DevTools.
      .catch(() => setStatus("offline"));
  }, []);

  const label = {
    carregando: "Verificando API...",
    online: "API online",
    offline: "API offline ou bloqueada por CORS",
  }[status];

  return (
    <span className={`${styles.badge} ${styles[status]}`}>
      <span className={styles.dot} />
      {label}
    </span>
  );
}
