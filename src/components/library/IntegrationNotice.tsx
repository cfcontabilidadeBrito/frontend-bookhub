import { PlugZap } from "lucide-react";
import styles from "./IntegrationNotice.module.css";

// Aviso discreto (apenas para a aula) indicando qual endpoint ainda falta integrar.
export function IntegrationNotice({ endpoints }: { endpoints: string[] }) {
  return (
    <div className={styles.notice} role="note">
      <PlugZap size={16} />
      <span>
        Dados aguardando integração com {endpoints.map((e, i) => (
          <span key={e}>
            {i > 0 && (i === endpoints.length - 1 ? " e " : ", ")}
            <code>{e}</code>
          </span>
        ))}{" "}
        em <code>src/lib/data.ts</code>.
      </span>
    </div>
  );
}
