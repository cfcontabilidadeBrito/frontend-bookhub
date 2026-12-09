"use client";

import { useMemo, useState } from "react";
import { BookCopy, Globe, LayoutGrid, List, Plus, Search } from "lucide-react";
import { criarLivroAction, importarLivroAction } from "@/app/dashboard/actions";
import { ActionFormModal } from "@/components/library/ActionFormModal";
import { CategoriaChips, LivroDetalhe } from "@/components/library/LivroDetalhe";
import { PageHeader } from "@/components/library/PageHeader";
import { DisponibilidadeBadge } from "@/components/ui/Badge";
import { BookCover } from "@/components/ui/BookCover";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, Input, Select } from "@/components/ui/Form";
import { Pagination } from "@/components/ui/Pagination";
import { Table, Td, Th } from "@/components/ui/Table";
import { useStoredState } from "@/lib/useStoredState";
import { categoriasDoLivro, type Categoria, type Livro } from "@/lib/types";
import styles from "../listas.module.css";

const POR_PAGINA = 12;

type Disponibilidade = "todos" | "disponivel" | "indisponivel";

export function LivrosCatalogo({
  livros,
  categorias,
  buscaInicial,
}: {
  livros: Livro[] | null;
  categorias: Categoria[] | null;
  buscaInicial: string;
}) {
  const [busca, setBusca] = useState(buscaInicial);
  const [categoria, setCategoria] = useState("todas");
  const [disp, setDisp] = useState<Disponibilidade>("todos");
  const [pagina, setPagina] = useState(1);
  const [visao, setVisao] = useStoredState<"tabela" | "cards">("bookhub-acervo-visao", "tabela");
  const [modal, setModal] = useState(false);
  const [importar, setImportar] = useState(false);
  const [selecionado, setSelecionado] = useState<Livro | null>(null);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return (livros ?? []).filter((l) => {
      const casaBusca =
        !termo || [l.titulo, l.autor ?? "", l.isbn ?? ""].some((campo) => campo.toLowerCase().includes(termo));
      // Um livro pode ter várias categorias: casa se QUALQUER uma for a escolhida
      const casaCategoria = categoria === "todas" || categoriasDoLivro(l).some((c) => String(c.id) === categoria);
      const casaDisp = disp === "todos" || (disp === "disponivel" ? l.estoque > 0 : l.estoque <= 0);
      return casaBusca && casaCategoria && casaDisp;
    });
  }, [livros, busca, categoria, disp]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const visiveis = filtrados.slice((paginaAtual - 1) * POR_PAGINA, paginaAtual * POR_PAGINA);

  // Qualquer mudança de filtro volta para a página 1
  const filtrar = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPagina(1);
  };

  return (
    <>
      <PageHeader
        title="Acervo de livros"
        description="Gerencie o catálogo, a disponibilidade e as categorias das obras."
        actions={
          <>
            <Button variant="secondary" onClick={() => setImportar(true)}>
              <Globe size={16} /> Importar por ISBN
            </Button>
            <Button onClick={() => setModal(true)}>
              <Plus size={16} /> Adicionar livro
            </Button>
          </>
        }
      />

      <Card padded={false}>
        <div className={styles.toolbar}>
          <Input
            className={styles.busca}
            icon={<Search size={16} />}
            placeholder="Buscar por título, autor ou ISBN"
            value={busca}
            onChange={(e) => filtrar(setBusca)(e.target.value)}
            aria-label="Buscar livros"
          />
          <Select className={styles.filtro} value={categoria} onChange={(e) => filtrar(setCategoria)(e.target.value)} aria-label="Categoria">
            <option value="todas">Todas as categorias</option>
            {categorias?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </Select>
          <Select className={styles.filtro} value={disp} onChange={(e) => filtrar(setDisp)(e.target.value as Disponibilidade)} aria-label="Disponibilidade">
            <option value="todos">Qualquer disponibilidade</option>
            <option value="disponivel">Disponíveis</option>
            <option value="indisponivel">Indisponíveis</option>
          </Select>
          <div className={styles.toggle} role="group" aria-label="Modo de visualização">
            <button aria-pressed={visao === "tabela"} onClick={() => setVisao("tabela")} aria-label="Ver em tabela">
              <List size={16} />
            </button>
            <button aria-pressed={visao === "cards"} onClick={() => setVisao("cards")} aria-label="Ver em cards">
              <LayoutGrid size={16} />
            </button>
          </div>
        </div>

        {livros === null ? (
          <EmptyState
            icon={<BookCopy size={22} />}
            title="Acervo aguardando integração"
            description={<>Conecte <code>GET /livros</code> em <code>src/lib/data.ts</code> para listar o catálogo.</>}
          />
        ) : livros.length === 0 ? (
          <EmptyState
            icon={<BookCopy size={22} />}
            title="Nenhum livro cadastrado"
            description="Comece adicionando o primeiro livro ao acervo."
            action={<Button onClick={() => setModal(true)}><Plus size={16} /> Adicionar livro</Button>}
          />
        ) : filtrados.length === 0 ? (
          <EmptyState icon={<Search size={22} />} title="Nenhum resultado" description="Ajuste a busca ou os filtros." />
        ) : visao === "tabela" ? (
          <Table>
            <thead>
              <tr>
                <Th>Livro</Th>
                <Th>Categorias</Th>
                <Th>ISBN</Th>
                <Th align="right">Disponíveis</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {visiveis.map((l) => (
                // Clicar na linha é atalho de mouse; teclado e leitor de tela usam o botão do título
                <tr key={l.id} className={styles.clicavel} onClick={() => setSelecionado(l)}>
                  <Td>
                    <span className={styles.livroCell}>
                      <BookCover titulo={l.titulo} capaUrl={l.capaUrl} size="sm" />
                      <span>
                        <button type="button" className={styles.tituloBotao} onClick={() => setSelecionado(l)}>
                          <strong>{l.titulo}</strong>
                        </button>
                        <span>{l.autor}</span>
                      </span>
                    </span>
                  </Td>
                  <Td label="Categorias"><CategoriaChips livro={l} max={2} /></Td>
                  <Td label="ISBN" className="tabular">{l.isbn ?? <span className={styles.sub}>—</span>}</Td>
                  <Td label="Disponíveis" align="right" className="tabular">{l.estoque}</Td>
                  <Td label="Status"><DisponibilidadeBadge estoque={l.estoque} /></Td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <div className={styles.gridCards}>
            {visiveis.map((l) => (
              <article key={l.id} className={`${styles.bookCard} ${styles.clicavel}`} onClick={() => setSelecionado(l)}>
                <BookCover titulo={l.titulo} autor={l.autor} capaUrl={l.capaUrl} />
                <div>
                  <h3 className="serif">
                    <button type="button" className={styles.tituloBotao} onClick={() => setSelecionado(l)}>
                      {l.titulo}
                    </button>
                  </h3>
                  <p>{l.autor}</p>
                </div>
                <div className={styles.bookMeta}>
                  <CategoriaChips livro={l} max={1} />
                  <DisponibilidadeBadge estoque={l.estoque} />
                </div>
              </article>
            ))}
          </div>
        )}

        <Pagination page={paginaAtual} pageSize={POR_PAGINA} total={filtrados.length} onChange={setPagina} />
      </Card>

      <ActionFormModal
        open={modal}
        onClose={() => setModal(false)}
        title="Adicionar livro"
        description="Cadastre uma nova obra no acervo da empresa."
        submitLabel="Salvar livro"
        action={criarLivroAction}
      >
        <div className={styles.formGrid}>
          <div className={styles.full}>
            <Field label="Título">
              <Input name="titulo" required placeholder="Ex.: Dom Casmurro" autoFocus />
            </Field>
          </div>
          <div className={styles.full}>
            <Field label="Autor">
              <Input name="autor" required placeholder="Ex.: Machado de Assis" />
            </Field>
          </div>
          <Field label="Categoria">
            <Select name="categoriaId" defaultValue="">
              <option value="">Sem categoria</option>
              {categorias?.map((c) => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
            </Select>
          </Field>
          <Field label="Exemplares">
            <Input name="estoque" type="number" min={0} defaultValue={1} required />
          </Field>
          <Field label="ISBN" hint="Opcional.">
            <Input name="isbn" placeholder="978-85-..." />
          </Field>
          <Field label="Ano de publicação" hint="Opcional.">
            <Input name="anoPublicacao" type="number" min={1} placeholder="Ex.: 1899" />
          </Field>
          <div className={styles.full}>
            <Field label="URL da capa" hint="Opcional. Ex.: https://covers.openlibrary.org/b/isbn/9788525406798-L.jpg">
              <Input name="capaUrl" type="url" placeholder="https://..." />
            </Field>
          </div>
          <div className={styles.full}>
            <Field label="Sinopse" hint="Opcional.">
              <Input name="sinopse" placeholder="Resumo da obra" />
            </Field>
          </div>
        </div>
      </ActionFormModal>

      <ActionFormModal
        open={importar}
        onClose={() => setImportar(false)}
        title="Importar por ISBN"
        description="Busca título, autor, capa e sinopse na Open Library (ou Google Books) e cadastra no acervo."
        submitLabel="Importar livro"
        action={importarLivroAction}
      >
        <div className={styles.formGrid}>
          <div className={styles.full}>
            <Field label="ISBN" hint="10 ou 13 dígitos. Ex.: 9780060935467">
              <Input name="isbn" required placeholder="978..." autoFocus />
            </Field>
          </div>
          <Field label="Categoria">
            <Select name="categoriaId" defaultValue="">
              <option value="">Sem categoria</option>
              {categorias?.map((c) => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
            </Select>
          </Field>
          <Field label="Exemplares">
            <Input name="estoque" type="number" min={0} defaultValue={1} required />
          </Field>
        </div>
      </ActionFormModal>

      <LivroDetalhe livro={selecionado} onClose={() => setSelecionado(null)} />
    </>
  );
}
