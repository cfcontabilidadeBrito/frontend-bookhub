import { Navbar } from "@/components/Navbar";
import { CorsDemo } from "./CorsDemo";
import styles from "./cors.module.css";

export default function CorsPage() {
  return (
    <>
      <Navbar />
      <main className={`container ${styles.page}`}>
        <h1 className="serif">Laboratório de CORS</h1>
        <p className={styles.intro}>
          Esta página roda em <code>http://localhost:3001</code> e a API em{" "}
          <code>http://localhost:3000</code>: <strong>origens diferentes</strong> (a porta faz parte da
          origem). Abra o DevTools (F12) → aba Network e execute cada teste.
          <br />
          Experimente: no backend, troque <code>CORS_ORIGINS</code> no <code>.env</code> para outra origem,
          reinicie e rode de novo.
        </p>
        <CorsDemo />
      </main>
    </>
  );
}
