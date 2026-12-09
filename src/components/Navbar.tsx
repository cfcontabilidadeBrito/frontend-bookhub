import Link from "next/link";
import { Logo } from "@/components/shell/Logo";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { buttonClass } from "@/components/ui/Button";
import styles from "./Navbar.module.css";

export function Navbar() {
  return (
    <header className={styles.header}>
      <nav className={`container ${styles.nav}`}>
        <Link href="/" aria-label="BookHub — início">
          <Logo />
        </Link>
        <div className={styles.links}>
          <Link href="/cors" className={styles.link}>Lab CORS</Link>
          <ThemeToggle />
          <Link href="/login" className={buttonClass("primary", "sm")}>
            Entrar
          </Link>
        </div>
      </nav>
    </header>
  );
}
