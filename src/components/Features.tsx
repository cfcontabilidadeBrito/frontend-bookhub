"use client";

import { motion } from "motion/react";
import { BookMarked, Building2, Repeat, ShieldCheck } from "lucide-react";
import styles from "./Features.module.css";

const features = [
  { icon: BookMarked, title: "Acervo", text: "Livros e categorias por empresa, com controle de exemplares." },
  { icon: Repeat, title: "Empréstimos", text: "Registre saídas e devoluções e acompanhe atrasos." },
  { icon: Building2, title: "Multiempresa", text: "Um usuário, várias empresas. Escolha o contexto no login." },
  { icon: ShieldCheck, title: "Papéis", text: "Administradores gerenciam; leitores veem o que é seu." },
];

export function Features() {
  return (
    <section className={`container ${styles.section}`}>
      <h2 className={`serif ${styles.heading}`}>Feito para quem cuida de livros.</h2>
      <div className={styles.grid}>
        {features.map(({ icon: Icon, title, text }, i) => (
          <motion.article
            key={title}
            className={styles.card}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.4, delay: i * 0.06 }}
          >
            <span className={styles.icon}>
              <Icon size={18} />
            </span>
            <h3>{title}</h3>
            <p>{text}</p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
