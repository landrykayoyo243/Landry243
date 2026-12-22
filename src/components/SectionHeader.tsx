import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface SectionHeaderProps {
  eyebrow: string;
  titleLead: string;
  titleAccent?: string;
  subtitle?: string;
  actionHref?: string;
  actionLabel?: string;
}

export function SectionHeader({
  eyebrow,
  titleLead,
  titleAccent,
  subtitle,
  actionHref,
  actionLabel,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="max-w-2xl space-y-2.5">
        <p className="ds-eyebrow">{eyebrow}</p>
        <h2 className="ds-h2">
          {titleLead}{" "}
          {titleAccent && (
            <span className="text-[var(--color-primary)]">{titleAccent}</span>
          )}
        </h2>
        {subtitle && <p className="ds-body pt-1">{subtitle}</p>}
      </div>

      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--color-primary)] transition-colors hover:text-[var(--color-primary-hover)]"
        >
          {actionLabel}
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
