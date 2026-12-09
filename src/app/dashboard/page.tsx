import Link from "next/link";
import { AlertTriangle, ArrowRight, BookCheck, BookCopy, BookOpen, Repeat, Undo2 } from "lucide-react";
import { DisponibilidadeBadge } from "@/components/ui/Badge";
import { BookCover } from "@/components/ui/BookCover";
import { buttonClass } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { EmprestimosTable } from "@/components/library/EmprestimosTable";
import { IntegrationNotice } from "@/components/library/IntegrationNotice";
import { StatCard } from "@/components/library/StatCard";
import { getUsuarioLogado } from "@/lib/auth";
import { carregarEmprestimos, carregarLivros } from "@/lib/data";
import { formatarDataHora, primeiroNome, saudacao } from "@/lib/format";
import { categoriasDoLivro, type Emprestimo, type Livro } from "@/lib/types";
import styles from "./dashboard.module.css";

export default async function DashboardPage() {
  const [usuario, livros, emprestimos] = await Promise.all([
    getUsuarioLogado(), // cacheado: mesma chamada do layout
    carregarLivros(),
    carregarEmprestimos(),
  ]);

  const pendentes = [livros === null && "GET /livros", emprestimos === null && "GET /emprestimos"].filter(Boolean) as string[];

  return (
    <>
      <header className={styles.welcome}>
        <h2 className="serif">
          {saudacao()}, {primeiroNome(usuario.nome)}. <em>Seja bem-vindo ao BookHub.</em>
        </h2>
        <p>Acompanhe a movimentação e o desempenho da biblioteca.</p>
      </header>

      {pendentes.length > 0 && <IntegrationNotice endpoints={pendentes} />}

      <Indicadores livros={livros} emprestimos={emprestimos} />

      <div className={styles.grid}>
        <Card padded={false} className={styles.movimentacoes}>
          <div className={styles.cardPad}>
            <CardHeader
              title="Movimentações recentes"
              description="Últimos empréstimos registrados"
              action={
                <Link href="/dashboard/emprestimos" className={buttonClass("ghost", "sm")}>
                  Ver todos <ArrowRight size={14} />
                </Link>
              }
            />
          </div>
          {emprestimos && emprestimos.length > 0 ? (
            <EmprestimosTable emprestimos={ordenarPorData(emprestimos).slice(0, 6)} />
          ) : (
            <EmptyState
              compact
              icon={<Repeat size={20} />}
              title={emprestimos === null ? "Empréstimos não integrados" : "Nenhum empréstimo ainda"}
              description={emprestimos === null ? <>Conecte <code>GET /emprestimos</code> para ver as movimentações.</> : "Os empréstimos aparecerão aqui."}
            />
          )}
        </Card>

        <Card className={styles.atividade}>
          <CardHeader title="Atividade recente" description="Empréstimos e devoluções" />
          <AtividadeRecente emprestimos={emprestimos} />
        </Card>
      </div>

      <section className={styles.destaques}>
        <div className={styles.secaoTopo}>
          <div>
            <h3 className="serif">Livros em destaque</h3>
            <p className="muted">Disponíveis no acervo agora</p>
          </div>
          <Link href="/dashboard/livros" className={buttonClass("ghost", "sm")}>
            Ver acervo <ArrowRight size={14} />
          </Link>
        </div>
        <LivrosDestaque livros={livros} />
      </section>
    </>
  );
}

function Indicadores({ livros, emprestimos }: { livros: Livro[] | null; emprestimos: Emprestimo[] | null }) {
  const aguardando = "Aguardando integração";
  const disponiveis = livros?.filter((l) => l.estoque > 0) ?? null;
  const exemplares = livros?.reduce((s, l) => s + l.estoque, 0) ?? 0;
  const ativos = emprestimos?.filter((e) => e.status === "ativo") ?? null;
  const atrasados = emprestimos?.filter((e) => e.status === "atrasado") ?? null;

  return (
    <div className={styles.stats}>
      <StatCard
        label="Livros cadastrados"
        value={livros?.length ?? null}
        icon={BookCopy}
        hint={livros ? `${new Set(livros.flatMap((l) => categoriasDoLivro(l).map((c) => c.id))).size} categorias no acervo` : aguardando}
      />
      <StatCard
        label="Livros disponíveis"
        value={disponiveis?.length ?? null}
        icon={BookCheck}
        tone="success"
        hint={livros ? `${exemplares.toLocaleString("pt-BR")} exemplares em estoque` : aguardando}
      />
      <StatCard
        label="Empréstimos ativos"
        value={ativos?.length ?? null}
        icon={Repeat}
        hint={emprestimos ? `${emprestimos.length} empréstimos no total` : aguardando}
      />
      <StatCard
        label="Empréstimos atrasados"
        value={atrasados?.length ?? null}
        icon={AlertTriangle}
        tone={atrasados && atrasados.length > 0 ? "danger" : "warning"}
        hint={atrasados ? (atrasados.length > 0 ? "Requer atenção" : "Nenhum atraso no momento") : aguardando}
      />
    </div>
  );
}

function ordenarPorData(lista: Emprestimo[]) {
  return [...lista].sort((a, b) => b.emprestadoEm.localeCompare(a.emprestadoEm));
}

function AtividadeRecente({ emprestimos }: { emprestimos: Emprestimo[] | null }) {
  if (!emprestimos || emprestimos.length === 0) {
    return (
      <EmptyState
        compact
        icon={<BookOpen size={20} />}
        title="Sem atividade"
        description={emprestimos === null ? "Aguardando integração dos empréstimos." : "Nada aconteceu por aqui ainda."}
      />
    );
  }

  // Eventos derivados dos empréstimos: cada um gera "emprestou" e, se houver, "devolveu"
  const eventos = emprestimos
    .flatMap((e) => [
      { id: `e${e.id}`, tipo: "emprestimo" as const, data: e.emprestadoEm, e },
      ...(e.devolvidoEm ? [{ id: `d${e.id}`, tipo: "devolucao" as const, data: e.devolvidoEm, e }] : []),
    ])
    .sort((a, b) => b.data.localeCompare(a.data))
    .slice(0, 6);

  return (
    <ol className={styles.timeline}>
      {eventos.map(({ id, tipo, data, e }) => (
        <li key={id}>
          <span className={`${styles.evIcon} ${tipo === "devolucao" ? styles.evDevolucao : ""}`}>
            {tipo === "devolucao" ? <Undo2 size={14} /> : <Repeat size={14} />}
          </span>
          <div>
            <p>
              <strong>{e.usuario}</strong> {tipo === "devolucao" ? "devolveu" : "pegou emprestado"}{" "}
              <span className="serif">{e.livro}</span>
            </p>
            <time className="tabular">{formatarDataHora(data)}</time>
          </div>
        </li>
      ))}
    </ol>
  );
}

function LivrosDestaque({ livros }: { livros: Livro[] | null }) {
  const destaque = livros?.filter((l) => l.estoque > 0).slice(0, 5) ?? [];

  if (destaque.length === 0) {
    return (
      <Card>
        <EmptyState
          compact
          icon={<BookCopy size={20} />}
          title={livros === null ? "Acervo não integrado" : "Nenhum livro disponível"}
          description={livros === null ? <>Conecte <code>GET /livros</code> para exibir os destaques.</> : "Cadastre livros para vê-los aqui."}
        />
      </Card>
    );
  }

  return (
    <div className={styles.livros}>
      {destaque.map((l) => (
        <article key={l.id} className={styles.livro}>
          <BookCover titulo={l.titulo} autor={l.autor} capaUrl={l.capaUrl} />
          <div>
            <h4 className="serif">{l.titulo}</h4>
            <p className="muted">{l.autor}</p>
          </div>
          <div className={styles.livroMeta}>
            <span>{l.categoria ?? "Sem categoria"}</span>
            <DisponibilidadeBadge estoque={l.estoque} />
          </div>
        </article>
      ))}
    </div>
  );
}
