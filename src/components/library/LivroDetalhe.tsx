"use client";

import type { ReactNode } from "react";
import { DisponibilidadeBadge } from "@/components/ui/Badge";
import { BookCover } from "@/components/ui/BookCover";
import { Modal } from "@/components/ui/Modal";
import { categoriasDoLivro, type Livro } from "@/lib/types";
import styles from "./LivroDetalhe.module.css";

// Chips com todas as categorias do livro (a principal vem primeiro e destacada)
export function CategoriaChips({ livro, max }: { livro: Livro; max?: number }) {
  const todas = categoriasDoLivro(livro);
  if (todas.length === 0) return <span className={styles.vazio}>Sem categoria</span>;

  const visiveis = max ? todas.slice(0, max) : todas;
  const resto = todas.length - visiveis.length;
  return (
    <span className={styles.chips}>
      {visiveis.map((c) => (
        <span key={c.id} className={`${styles.chip} ${c.id === livro.categoriaId ? styles.principal : ""}`}>
          {c.nome}
        </span>
      ))}
      {resto > 0 && <span className={styles.chip} title={todas.slice(visiveis.length).map((c) => c.nome).join(", ")}>+{resto}</span>}
    </span>
  );
}

// idExterno -> página da obra na API externa de origem
// (Open Library: "OL...W" = obra, "OL...M" = edição; o resto vem do Google Books)
function linkExterno(idExterno: string | null) {
  if (!idExterno) return null;
  if (/^OL\d+W$/.test(idExterno)) return `https://openlibrary.org/works/${idExterno}`;
  if (/^OL\d+M$/.test(idExterno)) return `https://openlibrary.org/books/${idExterno}`;
  return `https://books.google.com/books?id=${encodeURIComponent(idExterno)}`;
}

// Detalhe do livro: capa grande, sinopse e ficha técnica
export function LivroDetalhe({
  livro,
  onClose,
  footer,
}: {
  livro: Livro | null;
  onClose: () => void;
  footer?: ReactNode;
}) {
  const ficha: [string, string | number | null | undefined][] = livro
    ? [
        ["Autor", livro.autor],
        ["Editora", livro.editora],
        ["Ano", livro.anoPublicacao],
        ["Páginas", livro.paginas],
        ["ISBN", livro.isbn],
        ["Exemplares disponíveis", livro.estoque],
      ]
    : [];

  return (
    <Modal wide open={livro !== null} onClose={onClose} title={livro?.titulo ?? ""} description={livro?.autor ?? undefined} footer={footer}>
      {livro && (
        <div className={styles.detalhe}>
          <div className={styles.capa}>
            <BookCover titulo={livro.titulo} autor={livro.autor} capaUrl={livro.capaUrl} size="lg" />
            <DisponibilidadeBadge estoque={livro.estoque} />
          </div>

          <div className={styles.info}>
            <CategoriaChips livro={livro} />

            <section>
              <h3 className={styles.secao}>Sinopse</h3>
              <p className={styles.sinopse}>{livro.sinopse || "Sinopse não informada."}</p>
            </section>

            <dl className={styles.ficha}>
              {ficha.map(([rotulo, valor]) => (
                <div key={rotulo}>
                  <dt>{rotulo}</dt>
                  <dd className="tabular">{valor ?? "—"}</dd>
                </div>
              ))}
            </dl>

            {linkExterno(livro.idExterno) && (
              <p className={styles.fonte}>
                Fonte externa:{" "}
                <a href={linkExterno(livro.idExterno)!} target="_blank" rel="noreferrer">
                  {livro.idExterno}
                </a>
              </p>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
