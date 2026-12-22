import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Code2,
  Network,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CoverImage } from "@/components/CoverImage";
import { ProjectCard } from "@/components/ProjectCard";
import { ShareButton } from "@/components/ShareButton";
import { CTABanner } from "@/components/CTABanner";
import { Badge, Breadcrumbs, ButtonLink, Card } from "@/components/ui";
import { servicesList } from "@/data/site";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedProjects } from "@/lib/queries";

const iconMap = {
  network: Network,
  shield: ShieldCheck,
  code: Code2,
  wrench: Wrench,
};

export function generateStaticParams() {
  return servicesList.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = servicesList.find((s) => s.slug === slug);
  if (!service) return {};
  return buildPageMetadata({
    title: service.title,
    description: service.subtitle,
    path: `/services/${service.slug}`,
    image: service.coverImage,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = servicesList.find((s) => s.slug === slug);

  if (!service) {
    notFound();
  }

  const otherServices = servicesList.filter((s) => s.slug !== service.slug);
  const allProjects = await getPublishedProjects();
  const relatedProjects = service.relatedCategory
    ? allProjects
        .filter((p) => p.category === service.relatedCategory)
        .slice(0, 2)
    : allProjects.slice(0, 2);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <Navbar />

      <main className="flex-1 py-6 sm:py-12">
        {/* Barre de navigation haute */}
        <div className="mx-auto max-w-5xl px-5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <Breadcrumbs
              className="hidden sm:flex"
              items={[
                { label: "Accueil", href: "/" },
                { label: "Services", href: "/services" },
                { label: service.title },
              ]}
            />
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)] transition-colors hover:text-[var(--color-primary-hover)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Retour aux services
            </Link>
          </div>
        </div>

        {/* En-tête éditorial compact */}
        <header className="mx-auto mt-6 max-w-3xl px-5 text-left sm:mt-10 sm:px-6 sm:text-center">
          <Badge variant="accent">{service.tag}</Badge>
          <h1 className="ds-h1 mt-3.5">{service.title}</h1>
          <p className="ds-body mt-3 max-w-2xl sm:mx-auto">{service.subtitle}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3 sm:justify-center">
            <ButtonLink href="/contact" variant="primary" size="md">
              Demander un devis
              <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ShareButton title={service.title} summary={service.subtitle} />
          </div>
        </header>

        {/* Visuel 16:9 */}
        <figure className="mx-auto mt-7 max-w-4xl px-5 sm:mt-9 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] shadow-[var(--shadow-md)]">
            <CoverImage
              src={service.coverImage}
              alt={service.title}
              ratio="16/9"
              priority
              zoomOnHover={false}
            />
          </div>
        </figure>

        {/* Corps structuré & compact */}
        <div className="mx-auto mt-10 max-w-4xl space-y-10 px-5 sm:px-6 lg:px-8">
          {/* Enjeux & Approche */}
          <section className="mx-auto max-w-[720px] space-y-4">
            <h2 className="ds-eyebrow">Enjeux &amp; Approche</h2>
            <p className="ds-body text-[var(--color-text-primary)]!">
              {service.overview}
            </p>
            <p className="ds-body">{service.approach}</p>
          </section>

          {/* Prestations & Bénéfices */}
          <section className="grid gap-5 md:grid-cols-2">
            <Card className="p-5 sm:p-6">
              <h2 className="ds-eyebrow">Ce que nous mettons en place</h2>
              <ul className="mt-4 space-y-2.5">
                {service.deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-snug text-[var(--color-text-primary)]"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card variant="subtle" className="p-5 sm:p-6">
              <h2 className="ds-eyebrow">Bénéfices opérationnels</h2>
              <ul className="mt-4 space-y-2.5">
                {service.benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-2.5 text-sm leading-snug text-[var(--color-text-primary)]"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[var(--color-primary)] shadow-[var(--shadow-sm)]">
                      <Sparkles className="h-3 w-3" />
                    </span>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 border-t border-[var(--color-border)] pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                  Cas d&apos;usage typiques
                </p>
                <ul className="mt-2.5 space-y-1.5">
                  {service.useCases.map((useCase) => (
                    <li
                      key={useCase}
                      className="text-xs leading-relaxed text-[var(--color-text-secondary)]"
                    >
                      • {useCase}
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </section>

          {/* Méthode d'intervention en 3 étapes */}
          <section className="border-t border-[var(--color-border)] pt-9">
            <h2 className="ds-eyebrow">Déroulement de l&apos;intervention</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {service.methodology.map((item) => (
                <div
                  key={item.step}
                  className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5"
                >
                  <span className="font-mono text-xs font-semibold text-[var(--color-primary)]">
                    Étape {item.step}
                  </span>
                  <h3 className="mt-1.5 text-sm font-semibold text-[var(--color-text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Réalisations associées */}
          {relatedProjects.length > 0 && (
            <section className="border-t border-[var(--color-border)] pt-9">
              <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                  <p className="ds-eyebrow">Réalisations associées</p>
                  <h2 className="ds-h3 mt-1.5">Exemples concrets</h2>
                </div>
                <ButtonLink href="/projets" variant="outline" size="sm">
                  Tous les projets
                </ButtonLink>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                {relatedProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            </section>
          )}

          {/* Explorer les autres services */}
          <section className="border-t border-[var(--color-border)] pt-9">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="ds-eyebrow">Autres domaines d&apos;intervention</h2>
              <Link
                href="/services"
                className="text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
              >
                Voir tout
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {otherServices.map((other) => {
                const Icon = iconMap[other.icon] || Network;
                return (
                  <Link
                    key={other.id}
                    href={`/services/${other.slug}`}
                    className="group flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition-colors hover:border-[var(--color-primary)]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-bg-subtle)] text-[var(--color-primary)] transition-colors group-hover:bg-[var(--color-primary)] group-hover:text-white">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold leading-snug text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)]">
                        {other.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[var(--color-text-secondary)]">
                        {other.subtitle}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          <CTABanner
            title={`Un besoin en ${service.tag.toLowerCase()} ?`}
            description="Discutons de votre contexte pour définir une architecture fiable et adaptée à vos objectifs."
            primaryLabel="Demander un devis"
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
