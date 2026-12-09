"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { hash } from "@/lib/format";
import styles from "./BookCover.module.css";

// Capa do livro. Usa capaUrl (vinda da API) quando existe; sem imagem, ou se
// a imagem falhar ao carregar, geramos uma capa tipográfica com cor sólida
// estável por título.
// <img> comum (e não next/image) porque as capas vêm de domínios externos
// variados (Open Library, Google Books...), que o next/image exigiria
// liberar um a um em images.remotePatterns no next.config.ts.
export function BookCover({
  titulo,
  autor,
  capaUrl,
  size = "md",
}: {
  titulo: string;
  autor?: string | null;
  capaUrl?: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const [falhou, setFalhou] = useState(false);
  const cor = `var(--cover-${(hash(titulo) % 6) + 1})`;

  if (capaUrl && !falhou) {
    return (
      <img
        src={capaUrl}
        alt={`Capa de ${titulo}`}
        loading="lazy"
        onError={() => setFalhou(true)}
        className={`${styles.cover} ${styles[size]}`}
        style={{ background: cor }}
      />
    );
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
