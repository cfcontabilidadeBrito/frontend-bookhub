"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Database,
  Globe,
  Play,
  Server,
  ShieldCheck,
  ShieldQuestion,
  ShieldX,
  X,
} from "lucide-react";
import { chamarPeloServidor } from "./actions";
import styles from "./cors.module.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

type Resultado = { ok: boolean; resultado: string };
type NodeId = "B" | "N" | "A";
type Tone = "req" | "ok" | "err" | "neutral";
type ScenarioId = "simples" | "preflight" | "servidor";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Posição de cada ator no palco (porcentagem do palco).
const POS: Record<NodeId, { left: string; top: string }> = {
  B: { left: "13%", top: "30%" },
  A: { left: "87%", top: "30%" },
  N: { left: "50%", top: "78%" },
};

const NODES: { id: NodeId; titulo: string; sub: string; icon: typeof Globe }[] = [
  { id: "B", titulo: "Navegador", sub: "página em :3001", icon: Globe },
  { id: "A", titulo: "API Express", sub: "porta :3000", icon: Database },
  { id: "N", titulo: "Servidor Next", sub: "Server Action", icon: Server },
];

const SCENARIOS: Record<
  ScenarioId,
  { titulo: string; descricao: string; icon: typeof Globe; chamar: () => Promise<Resultado> }
> = {
  simples: {
    titulo: "Requisição simples",
    icon: Globe,
    descricao:
      "GET sem headers especiais. O navegador envia o header Origin e só entrega a resposta ao JavaScript se a API devolver Access-Control-Allow-Origin.",
    chamar: async () => {
      const res = await fetch(`${API_URL}/`);
      return { ok: res.ok, resultado: `${res.status} ${JSON.stringify(await res.json())}` };
    },
  },
  preflight: {
    titulo: "Com preflight",
    icon: ShieldQuestion,
    descricao:
      "GET /auth/me com header Authorization. Antes, o navegador envia um OPTIONS (preflight) perguntando se esse header é permitido. Token falso: esperamos 401, mas a resposta CHEGA ao JavaScript.",
    chamar: async () => {
      const res = await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: "Bearer token-falso" },
      });
      return { ok: true, resultado: `${res.status} ${JSON.stringify(await res.json())}` };
    },
  },
  servidor: {
    titulo: "Pelo servidor Next",
    icon: Server,
    descricao:
      "A chamada sai do servidor do Next, não do navegador. Não existe CORS aqui: funciona mesmo sem o pacote cors no backend.",
    chamar: () => chamarPeloServidor(),
  },
};

const TOUR: {
  titulo: string;
  texto: string;
  destaque: NodeId[];
  rodar?: ScenarioId;
}[] = [
  {
    titulo: "1. O que é uma origem?",
    texto:
      "Origem = protocolo + domínio + porta. A página (localhost:3001) e a API (localhost:3000) têm portas diferentes, então são origens diferentes, mesmo na mesma máquina.",
    destaque: ["B", "A"],
  },
  {
    titulo: "2. Quem aplica o CORS?",
    texto:
      "O NAVEGADOR. A API recebe e responde a requisição normalmente; é o navegador que decide se o JavaScript da página pode ler a resposta.",
    destaque: ["B"],
  },
  {
    titulo: "3. Requisição simples",
    texto:
      "O navegador manda o header Origin. Se a resposta vier com Access-Control-Allow-Origin igual à origem da página, ele libera. Sem o header, bloqueia. Clique em Rodar e acompanhe.",
    destaque: ["B", "A"],
    rodar: "simples",
  },
  {
    titulo: "4. Preflight (OPTIONS)",
    texto:
      "Com header Authorization (ou métodos como PATCH/DELETE), o navegador pergunta antes com um OPTIONS. Se a API não permitir, a requisição de verdade nem é enviada.",
    destaque: ["B", "A"],
    rodar: "preflight",
  },
  {
    titulo: "5. Servidor não tem CORS",
    texto:
      "Server Actions e rotas do Next chamam a API de servidor para servidor. Sem navegador no meio, não há CORS. É o padrão usado no login e no dashboard deste projeto.",
    destaque: ["B", "N", "A"],
    rodar: "servidor",
  },
  {
    titulo: "6. Agora é com você",
    texto:
      "No backend, mude CORS_ORIGINS no .env para outra origem, reinicie a API e rode os testes 1 e 2 de novo: eles devem ser bloqueados. O teste 3 continua funcionando.",
    destaque: [],
  },
];

type Pacote = { id: number; from: NodeId; to: NodeId; label: string; tone: Tone };
type LogItem = { id: number; text: string; tone: Tone };
type Veredito = { tone: "ok" | "err"; titulo: string; texto: string };

export function CorsDemo() {
  const [cenario, setCenario] = useState<ScenarioId>("simples");
  const [rodando, setRodando] = useState(false);
  const [pacote, setPacote] = useState<Pacote | null>(null);
  const [escudo, setEscudo] = useState<"ok" | "block" | "pergunta" | null>(null);
  const [log, setLog] = useState<LogItem[]>([]);
  const [veredito, setVeredito] = useState<Veredito | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [tour, setTour] = useState<number | null>(null);
  const [origem, setOrigem] = useState("http://localhost:3001");
  const seq = useRef(0);

  useEffect(() => setOrigem(window.location.origin), []);

  const passo = tour !== null ? TOUR[tour] : null;
  const destaque = passo?.destaque ?? [];

  async function executar(id: ScenarioId) {
    if (rodando) return;
    setCenario(id);
    setRodando(true);
    setPacote(null);
    setEscudo(null);
    setLog([]);
    setVeredito(null);
    setResultado(null);

    const anota = (text: string, tone: Tone = "neutral") =>
      setLog((l) => [...l, { id: ++seq.current, text, tone }]);
    const move = async (from: NodeId, to: NodeId, label: string, tone: Tone, texto: string) => {
      setPacote({ id: ++seq.current, from, to, label, tone });
      anota(texto, tone);
      await sleep(1400);
    };

    // A chamada REAL começa já; a animação espera o resultado nos pontos certos.
    const real = SCENARIOS[id].chamar().then(
      (r) => ({ bloqueado: false as const, r }),
      (e: unknown) => ({ bloqueado: true as const, e }),
    );

    if (id === "simples") {
      await move("B", "A", "GET /  ·  Origin: " + origem, "req", "Navegador envia GET com o header Origin.");
      const out = await real;
      if (out.bloqueado) {
        await move("A", "B", "200, sem Allow-Origin", "err", "A API respondeu, mas sem Access-Control-Allow-Origin.");
        setEscudo("block");
        anota("Navegador BLOQUEOU: o JavaScript não pode ler a resposta.", "err");
        setVeredito({
          tone: "err",
          titulo: "Bloqueado por CORS",
          texto: "A requisição chegou na API, mas o navegador escondeu a resposta. Veja o erro vermelho no console (F12).",
        });
        setResultado({ ok: false, resultado: `${out.e}` });
      } else {
        await move("A", "B", "200 + Allow-Origin ✓", "ok", "API devolveu Access-Control-Allow-Origin com a origem da página.");
        setEscudo("ok");
        anota("Navegador conferiu o header e LIBEROU a resposta.", "ok");
        setVeredito({ tone: "ok", titulo: "Permitido", texto: "A origem da página está em CORS_ORIGINS." });
        setResultado(out.r);
      }
    }

    if (id === "preflight") {
      setEscudo("pergunta");
      await move("B", "A", "OPTIONS  ·  pode usar Authorization?", "req", "Preflight: navegador pergunta se o header Authorization é permitido.");
      const out = await real;
      if (out.bloqueado) {
        await move("A", "B", "sem Allow-Headers", "err", "A API não autorizou esta origem/header no preflight.");
        setEscudo("block");
        anota("O GET de verdade nem foi enviado.", "err");
        setVeredito({
          tone: "err",
          titulo: "Preflight reprovado",
          texto: "Sem permissão no OPTIONS, o navegador cancela a requisição principal.",
        });
        setResultado({ ok: false, resultado: `${out.e}` });
      } else {
        await move("A", "B", "204 + Allow-Headers ✓", "ok", "API respondeu ao preflight permitindo o header.");
        setEscudo("ok");
        await move("B", "A", "GET /auth/me  ·  Bearer …", "req", "Agora sim: o GET de verdade é enviado.");
        await move("A", "B", "401 (token falso)", "ok", "API responde 401, e a resposta CHEGA ao JavaScript.");
        setVeredito({
          tone: "ok",
          titulo: "Permitido pelo CORS",
          texto: "O 401 é erro de autenticação, não de CORS: a API respondeu e o navegador deixou passar.",
        });
        setResultado(out.r);
      }
    }

    if (id === "servidor") {
      await move("B", "N", "Server Action", "req", "Navegador chama uma Server Action do Next.");
      await move("N", "A", "GET /  ·  sem Origin", "req", "O servidor do Next chama a API. Não existe navegador aqui.");
      const out = await real;
      const ok = !out.bloqueado && out.r.ok;
      await move("A", "N", ok ? "200" : "erro", ok ? "ok" : "err", ok ? "API respondeu ao servidor." : "A API não respondeu (está desligada?).");
      await move("N", "B", "resultado", ok ? "ok" : "err", "Next devolve só o resultado para a página.");
      anota("CORS não foi consultado em nenhum momento.", "neutral");
      setVeredito({
        tone: ok ? "ok" : "err",
        titulo: ok ? "Sem CORS" : "Falha na API",
        texto: ok
          ? "Servidor → servidor ignora CORS. Por isso login e dashboard funcionam mesmo com CORS_ORIGINS diferente."
          : "Confira se a API está rodando e se API_URL está correta.",
      });
      setResultado(out.bloqueado ? { ok: false, resultado: `${out.e}` } : out.r);
    }

    setPacote(null);
    setRodando(false);
  }

  return (
    <div className={styles.lab}>
      <div className={styles.toolbar}>
        <div className={styles.tabs}>
          {(Object.keys(SCENARIOS) as ScenarioId[]).map((id) => {
            const { icon: Icon, titulo } = SCENARIOS[id];
            return (
              <button
                key={id}
                className={`${styles.tab} ${cenario === id ? styles.tabAtiva : ""}`}
                onClick={() => !rodando && setCenario(id)}
                disabled={rodando}
              >
                <Icon size={16} /> {titulo}
              </button>
            );
          })}
        </div>
        <motion.button
          className={styles.tourBtn}
          onClick={() => setTour(tour === null ? 0 : null)}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          <Compass size={16} /> {tour === null ? "Iniciar tour guiado" : "Sair do tour"}
        </motion.button>
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={cenario}
          className={styles.descricao}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          {SCENARIOS[cenario].descricao}
        </motion.p>
      </AnimatePresence>

      <div className={styles.palco}>
        <svg className={styles.linhas} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <line x1="13" y1="30" x2="87" y2="30" />
          <line x1="13" y1="30" x2="50" y2="78" />
          <line x1="50" y1="78" x2="87" y2="30" />
        </svg>

        {NODES.map(({ id, titulo, sub, icon: Icon }) => {
          const ativo = destaque.includes(id);
          return (
            <motion.div
              key={id}
              className={styles.no}
              style={{ ...POS[id], x: "-50%", y: "-50%" }}
              animate={{
                scale: ativo ? 1.08 : 1,
                boxShadow: ativo ? "0 0 0 3px var(--primary)" : "0 0 0 0px transparent",
              }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
            >
              <Icon size={22} />
              <strong>{titulo}</strong>
              <span>{id === "B" ? origem.replace(/^https?:\/\//, "") : sub}</span>

              {id === "B" && (
                <AnimatePresence>
                  {escudo && (
                    <motion.div
                      key={escudo}
                      className={`${styles.escudo} ${styles[`escudo_${escudo}`]}`}
                      initial={{ scale: 0, rotate: -30 }}
                      animate={escudo === "block" ? { scale: 1, rotate: 0, x: [0, -6, 6, -4, 4, 0] } : { scale: 1, rotate: 0 }}
                      exit={{ scale: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 14 }}
                    >
                      {escudo === "ok" && <ShieldCheck size={22} />}
                      {escudo === "block" && <ShieldX size={22} />}
                      {escudo === "pergunta" && <ShieldQuestion size={22} />}
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </motion.div>
          );
        })}

        <AnimatePresence>
          {pacote && (
            <motion.div
              key={pacote.id}
              className={`${styles.pacote} ${styles[`pacote_${pacote.tone}`]}`}
              initial={{ ...POS[pacote.from], x: "-50%", y: "-50%", opacity: 0, scale: 0.6 }}
              animate={{ ...POS[pacote.to], x: "-50%", y: "-50%", opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 1.1, ease: "easeInOut" }}
            >
              {pacote.label}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className={styles.acoes}>
        <motion.button
          className={styles.button}
          onClick={() => executar(cenario)}
          disabled={rodando}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          <Play size={16} /> {rodando ? "Executando…" : "Executar teste"}
        </motion.button>
      </div>

      <div className={styles.painel}>
        <ol className={styles.log}>
          <AnimatePresence initial={false}>
            {log.map((item) => (
              <motion.li
                key={item.id}
                className={styles[`log_${item.tone}`]}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
              >
                {item.text}
              </motion.li>
            ))}
          </AnimatePresence>
          {log.length === 0 && <li className={styles.vazio}>Clique em “Executar teste” para ver o passo a passo.</li>}
        </ol>

        <AnimatePresence>
          {veredito && (
            <motion.div
              className={`${styles.veredito} ${veredito.tone === "ok" ? styles.vOk : styles.vErr}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <h3>{veredito.titulo}</h3>
              <p>{veredito.texto}</p>
              {resultado && <pre>{resultado.resultado}</pre>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {passo && tour !== null && (
          <motion.aside
            className={styles.tour}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
          >
            <button className={styles.fechar} onClick={() => setTour(null)} aria-label="Fechar tour">
              <X size={16} />
            </button>
            <AnimatePresence mode="wait">
              <motion.div
                key={tour}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
              >
                <h3>{passo.titulo}</h3>
                <p>{passo.texto}</p>
                {passo.rodar && (
                  <button className={styles.button} disabled={rodando} onClick={() => executar(passo.rodar!)}>
                    <Play size={14} /> Rodar este teste
                  </button>
                )}
              </motion.div>
            </AnimatePresence>
            <footer>
              <button className={styles.nav} disabled={tour === 0 || rodando} onClick={() => setTour(tour - 1)}>
                <ChevronLeft size={16} /> Anterior
              </button>
              <span className={styles.pontos}>
                {TOUR.map((_, i) => (
                  <i key={i} className={i === tour ? styles.pontoAtivo : ""} />
                ))}
              </span>
              {tour < TOUR.length - 1 ? (
                <button className={styles.nav} disabled={rodando} onClick={() => setTour(tour + 1)}>
                  Próximo <ChevronRight size={16} />
                </button>
              ) : (
                <button className={styles.nav} onClick={() => setTour(null)}>
                  Concluir
                </button>
              )}
            </footer>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
