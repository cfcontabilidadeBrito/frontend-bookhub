"use client";

import { useId, useTransition, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import type { AcaoResultado } from "@/app/dashboard/actions";

// Modal com formulário ligado a uma Server Action que devolve { ok, mensagem }.
export function ActionFormModal({
  open,
  onClose,
  title,
  description,
  submitLabel,
  action,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  submitLabel: string;
  action: (formData: FormData) => Promise<AcaoResultado>;
  children: ReactNode;
}) {
  const formId = useId();
  const toast = useToast();
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const r = await action(formData);
      toast({ tone: r.ok ? "success" : "warning", title: r.ok ? "Pronto" : "Não foi possível salvar", description: r.mensagem });
      if (r.ok) onClose();
    });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} type="button">
            Cancelar
          </Button>
          <Button type="submit" form={formId} loading={pending}>
            {submitLabel}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={onSubmit} style={{ display: "contents" }}>
        {children}
      </form>
    </Modal>
  );
}
