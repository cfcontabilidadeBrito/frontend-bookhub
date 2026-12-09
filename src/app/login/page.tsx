import Link from "next/link";
import { Logo } from "@/components/shell/Logo";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { LoginForm } from "./LoginForm";
import styles from "./login.module.css";

export default function LoginPage() {
  return (
    <main className={styles.page}>
      <aside className={styles.editorial}>
        <Link href="/">
          <Logo />
        </Link>
        <blockquote>
          <p className="serif">“Um quarto sem livros é como um corpo sem alma.”</p>
          <cite>— Cícero</cite>
        </blockquote>
        <span className={styles.rodape}>BookHub · Gestão de acervo e empréstimos</span>
      </aside>

      <section className={styles.formArea}>
        <div className={styles.topo}>
          <Link href="/" className={styles.mobileLogo}>
            <Logo />
          </Link>
          <ThemeToggle />
        </div>
        <LoginForm />
      </section>
    </main>
  );
}
