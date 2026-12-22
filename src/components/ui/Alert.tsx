import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";

export type AlertVariant = "info" | "success" | "warning" | "error";

const styles: Record<AlertVariant, { box: string; icon: typeof Info }> = {
  info: {
    box: "border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)]",
    icon: Info,
  },
  success: {
    box: "border-emerald-200 bg-[var(--color-success-soft)] text-emerald-900",
    icon: CheckCircle2,
  },
  warning: {
    box: "border-amber-200 bg-[var(--color-warning-soft)] text-amber-900",
    icon: AlertTriangle,
  },
  error: {
    box: "border-red-200 bg-[var(--color-error-soft)] text-red-900",
    icon: AlertCircle,
  },
};

export function Alert({
  variant = "info",
  children,
  className = "",
}: {
  variant?: AlertVariant;
  children: ReactNode;
  className?: string;
}) {
  const { box, icon: Icon } = styles[variant];
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-[var(--radius-md)] border px-4 py-3 text-xs font-medium leading-relaxed ${box} ${className}`.trim()}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div className="flex-1">{children}</div>
    </div>
  );
}
