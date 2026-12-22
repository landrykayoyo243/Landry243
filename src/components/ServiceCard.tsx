import Link from "next/link";
import { ArrowRight, Check, Code2, Network, ShieldCheck, Wrench } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { CoverImage } from "@/components/CoverImage";
import type { ServiceItem } from "@/data/site";

const iconMap = {
  network: Network,
  shield: ShieldCheck,
  code: Code2,
  wrench: Wrench,
};

export function ServiceCard({ service }: { service: ServiceItem }) {
  const Icon = iconMap[service.icon] || Network;

  return (
    <Link href={`/services/${service.slug}`} className="group block">
      <Card
        variant="interactive"
        className="flex h-full flex-col overflow-hidden p-0!"
      >
        <CoverImage
          src={service.coverImage}
          alt={service.title}
          ratio="16/9"
          className="border-b border-[var(--color-border)]"
        />

        <div className="flex flex-1 flex-col justify-between p-7 sm:p-8">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <Badge variant="accent">{service.tag}</Badge>
              <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-[var(--color-primary)] transition-colors group-hover:bg-[var(--color-primary)] group-hover:text-white">
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <h3 className="ds-h3 transition-colors group-hover:text-[var(--color-primary)]">
              {service.title}
            </h3>
            <p className="ds-body-sm mt-2.5">{service.description}</p>

            <ul className="mt-5 space-y-2 border-t border-[var(--color-border)] pt-4">
              {service.deliverables.slice(0, 3).map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs font-medium text-[var(--color-text-primary)]"
                >
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)]">
            Découvrir ce service
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>
      </Card>
    </Link>
  );
}
