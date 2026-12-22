import type { HTMLAttributes, ReactNode } from "react";

export type CardVariant = "default" | "subtle" | "interactive" | "dark";

const variantClasses: Record<CardVariant, string> = {
  default: "border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]",
  subtle: "border border-[var(--color-border)] bg-[var(--color-bg-subtle)]",
  interactive:
    "border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-md)]",
  dark: "bg-[var(--color-secondary)] text-white shadow-[var(--shadow-md)]",
};

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  children: ReactNode;
}

export function Card({
  variant = "default",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-[var(--radius-lg)] ${variantClasses[variant]} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
