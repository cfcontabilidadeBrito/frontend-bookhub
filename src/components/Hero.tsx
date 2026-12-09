"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import styles from "./Hero.module.css";

// Variants: o container anima os filhos em sequência (stagger)
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45 } },
};

export function Hero({ status }: { status: React.ReactNode }) {
  return (
    <motion.section className={`container ${styles.hero}`} variants={container} initial="hidden" animate="show">
      <motion.div variants={item}>{status}</motion.div>

      <motion.h1 variants={item} className={`serif ${styles.title}`}>
        Toda biblioteca merece <em>ordem</em> e um pouco de poesia.
      </motion.h1>

      <motion.p variants={item} className={styles.subtitle}>
        O BookHub reúne acervo, empréstimos e leitores em um só lugar, com a clareza de um
        software moderno e o cuidado de uma boa estante.
      </motion.p>

      <motion.div variants={item} className={styles.ctas}>
        <Link href="/login" className={`${buttonClass("primary")} ${styles.cta}`}>
          Acessar o sistema <ArrowRight size={16} />
        </Link>
        <Link href="/cors" className={`${buttonClass("secondary")} ${styles.cta}`}>
          Laboratório de CORS
        </Link>
      </motion.div>
    </motion.section>
  );
}
