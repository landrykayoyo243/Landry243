import type { ReactNode } from "react";

export type BadgeVariant = "neutral" | "accent" | "success" | "warning" | "danger" | "dark";

const styles: Record<BadgeVariant, string> = {
  neutral: "border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-[var(--color-text-secondary)]",
  accent: "border-transparent bg-[var(--color-primary-soft)] text-[var(--color-primary)]",
  success: "border-emerald-200 bg-[var(--color-success-soft)] text-[var(--color-success)]",
  warning: "border-amber-200 bg-[var(--color-warning-soft)] text-[var(--color-warning)]",
  danger: "border-red-200 bg-[var(--color-error-soft)] text-[var(--color-error)]",
  dark: "border-transparent bg-[var(--color-secondary)] text-white",
};

export function Badge({
  variant = "neutral",
  className = "",
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-0.5 text-[11px] font-semibold leading-tight ${styles[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
