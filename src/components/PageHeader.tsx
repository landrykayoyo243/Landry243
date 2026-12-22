import { Breadcrumbs, type BreadcrumbItem } from "@/components/ui";

interface PageHeaderProps {
  eyebrow: string;
  titleLead: string;
  titleAccent?: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
}

export function PageHeader({
  eyebrow,
  titleLead,
  titleAccent,
  subtitle,
  breadcrumbs,
}: PageHeaderProps) {
  const trail: BreadcrumbItem[] = breadcrumbs ?? [
    { label: "Accueil", href: "/" },
    { label: eyebrow },
  ];

  return (
    <section className="relative overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)]/60 pb-14 pt-10 sm:pb-16 sm:pt-14">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_60%_50%_at_50%_-20%,rgba(26,75,255,0.08),transparent)]"
        aria-hidden
      />
      <div className="ds-container relative">
        <Breadcrumbs items={trail} />

        <div className="mt-6 max-w-2xl space-y-3">
          <p className="ds-eyebrow">{eyebrow}</p>
          <h1 className="ds-h1">
            {titleLead}{" "}
            {titleAccent && (
              <span className="text-[var(--color-primary)]">{titleAccent}</span>
            )}
          </h1>
          {subtitle && <p className="ds-body pt-1">{subtitle}</p>}
        </div>
      </div>
    </section>
  );
}
