"use client";

import { useState, useTransition, type ReactNode } from "react";
import { Button, type ButtonVariant } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import type { AcaoResultado } from "@/app/dashboard/actions";

// Botão que pede confirmação num modal e então roda uma Server Action.
export function ConfirmAction({
  label,
  icon,
  title,
  description,
  confirmLabel,
  variant = "secondary",
  danger = false,
  action,
  onDone,
}: {
  label: string;
  icon?: ReactNode;
  title: string;
  description: string;
  confirmLabel: string;
  variant?: ButtonVariant;
  danger?: boolean;
  action: () => Promise<AcaoResultado>;
  onDone?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  function confirmar() {
    startTransition(async () => {
      const r = await action();
      toast({ tone: r.ok ? "success" : "warning", title: r.ok ? "Pronto" : "Não foi possível concluir", description: r.mensagem });
      if (r.ok) {
        setOpen(false);
        onDone?.();
      }
    });
  }

  return (
    <>
      <Button variant={variant} size="sm" onClick={() => setOpen(true)}>
        {icon}
        {label}
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        description={description}
        footer={
          <>
            <Button variant="secondary" type="button" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button variant={danger ? "danger" : "primary"} type="button" loading={pending} onClick={confirmar}>
              {confirmLabel}
            </Button>
          </>
        }
      >
        <span />
      </Modal>
    </>
  );
}
