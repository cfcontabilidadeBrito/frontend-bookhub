/* eslint-disable @next/next/no-img-element */
import { hash } from "@/lib/format";
import styles from "./BookCover.module.css";

// Capa do livro. O backend ainda não tem campo de capa (capaUrl):
// sem imagem, geramos uma capa tipográfica com cor sólida estável por título.
export function BookCover({
  titulo,
  autor,
  capaUrl,
  size = "md",
}: {
  titulo: string;
  autor?: string;
  capaUrl?: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const cor = `var(--cover-${(hash(titulo) % 6) + 1})`;

  if (capaUrl) {
    return <img src={capaUrl} alt={`Capa de ${titulo}`} className={`${styles.cover} ${styles[size]}`} />;
  }

  return (
    <div className={`${styles.cover} ${styles[size]} ${styles.generated}`} style={{ background: cor }} aria-hidden>
      {size === "sm" ? (
        <span className={`serif ${styles.initial}`}>{titulo.trim()[0]}</span>
      ) : (
        <>
          <span className={`serif ${styles.title}`}>{titulo}</span>
          {autor && <span className={styles.author}>{autor}</span>}
        </>
      )}
    </div>
  );
}
