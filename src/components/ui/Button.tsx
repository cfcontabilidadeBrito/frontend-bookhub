import type { ComponentProps } from "react";
import { Loader2 } from "lucide-react";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";

// Também usado em <Link className={buttonClass(...)}> quando o botão é um link
export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", iconOnly = false) {
  return [styles.button, styles[variant], styles[size], iconOnly && styles.iconOnly].filter(Boolean).join(" ");
}

type Props = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconOnly?: boolean;
  loading?: boolean;
};

export function Button({ variant, size, iconOnly, loading, className, children, disabled, ...rest }: Props) {
  return (
    <button
      className={`${buttonClass(variant, size, iconOnly)} ${className ?? ""}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Loader2 size={16} className={styles.spin} />}
      {children}
    </button>
  );
}
