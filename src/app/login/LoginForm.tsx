"use client";

import { useActionState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, Building2, ChevronRight, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Form";
import { loginAction, escolherEmpresaAction, type LoginState } from "./actions";
import styles from "./login.module.css";

const initialState: LoginState = { step: "login" };

const slide = {
  initial: { opacity: 0, x: 16 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -16 },
  transition: { duration: 0.2 },
};

export function LoginForm() {
  // useActionState liga o <form> à Server Action e devolve o estado retornado por ela
  const [loginState, login, loggingIn] = useActionState(loginAction, initialState);
  const [empresaState, escolher, escolhendo] = useActionState(escolherEmpresaAction, initialState);

  const precisaEscolher = loginState.step === "empresa";

  return (
    <div className={styles.card}>
      <AnimatePresence mode="wait" initial={false}>
        {!precisaEscolher ? (
          <motion.form key="login" action={login} className={styles.form} {...slide}>
            <header>
              <h1 className="serif">Bem-vindo de volta</h1>
              <p className="muted">Entre com sua conta para acessar a biblioteca.</p>
            </header>

            <Field label="Email">
              <Input icon={<Mail size={16} />} name="email" type="email" placeholder="voce@empresa.com" required autoComplete="email" />
            </Field>

            <Field label="Senha">
              <Input icon={<Lock size={16} />} name="senha" type="password" placeholder="••••••••" required autoComplete="current-password" />
            </Field>

            {loginState.erro && (
              <p className={styles.error} role="alert">
                <AlertCircle size={16} /> {loginState.erro}
              </p>
            )}

            <Button type="submit" loading={loggingIn} className={styles.submit}>
              {loggingIn ? "Entrando..." : "Entrar"}
            </Button>
          </motion.form>
        ) : (
          <motion.form key="empresa" action={escolher} className={styles.form} {...slide}>
            <header>
              <h1 className="serif">Olá, {loginState.nome}.</h1>
              <p className="muted">Escolha a empresa que deseja acessar.</p>
            </header>

            <ul className={styles.empresas}>
              {loginState.empresas?.map((empresa, i) => (
                <motion.li
                  key={empresa.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  {/* Cada botão envia seu próprio empresaId */}
                  <button type="submit" name="empresaId" value={empresa.id} className={styles.empresa} disabled={escolhendo}>
                    <span className={styles.empresaIcon}>
                      <Building2 size={18} />
                    </span>
                    <span className={styles.empresaInfo}>
                      <strong>{empresa.nome}</strong>
                      <small>{empresa.papel === "admin" ? "Administrador" : "Leitor"}</small>
                    </span>
                    <ChevronRight size={16} />
                  </button>
                </motion.li>
              ))}
            </ul>

            {empresaState.erro && (
              <p className={styles.error} role="alert">
                <AlertCircle size={16} /> {empresaState.erro}
              </p>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
