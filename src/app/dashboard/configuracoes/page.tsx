import { PageHeader } from "@/components/library/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { getUsuarioLogado } from "@/lib/auth";
import { formatarData } from "@/lib/format";
import { Preferencias } from "./Preferencias";
import styles from "./configuracoes.module.css";

export default async function ConfiguracoesPage() {
  const usuario = await getUsuarioLogado();

  return (
    <>
      <PageHeader title="Configurações" description="Preferências de interface e dados da sua conta." />
      <div className={styles.grid}>
        <Preferencias />
        <Card>
          <CardHeader title="Minha conta" description="Dados vindos de GET /auth/me" />
          <dl className={styles.dados}>
            <div><dt>Nome</dt><dd>{usuario.nome}</dd></div>
            <div><dt>Email</dt><dd>{usuario.email}</dd></div>
            <div><dt>Empresa atual</dt><dd>{usuario.empresaAtual?.nome ?? "—"}</dd></div>
            <div><dt>Papel</dt><dd>{usuario.empresaAtual ? (usuario.empresaAtual.papel === "admin" ? "Administrador" : "Leitor") : "—"}</dd></div>
            <div><dt>Membro desde</dt><dd className="tabular">{formatarData(usuario.criadoEm)}</dd></div>
          </dl>
        </Card>
      </div>
    </>
  );
}
