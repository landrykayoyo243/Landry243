import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CoverImage } from "@/components/CoverImage";
import { ProjectCard } from "@/components/ProjectCard";
import { CTABanner } from "@/components/CTABanner";
import { Badge, Breadcrumbs, ButtonLink, Card } from "@/components/ui";
import { servicesList } from "@/data/site";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedProjects } from "@/lib/queries";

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

  const allProjects = await getPublishedProjects();
  const relatedProjects = service.relatedCategory
    ? allProjects
        .filter((p) => p.category === service.relatedCategory)
        .slice(0, 2)
    : allProjects.slice(0, 2);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <Navbar />

      <main className="flex-1 py-12 sm:py-16">
        <div className="ds-container max-w-5xl!">
          <Breadcrumbs
            items={[
              { label: "Accueil", href: "/" },
              { label: "Services", href: "/services" },
              { label: service.title },
            ]}
          />

          <header className="mt-8 space-y-4">
            <Badge variant="accent">{service.tag}</Badge>
            <h1 className="ds-h1 max-w-3xl">{service.title}</h1>
            <p className="ds-body max-w-2xl">{service.subtitle}</p>
            <div className="pt-2">
              <ButtonLink href="/contact" variant="primary" size="lg">
                Demander un accompagnement
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
          </header>

          <div className="mt-10 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] shadow-[var(--shadow-md)]">
            <CoverImage
              src={service.coverImage}
              alt={service.title}
              ratio="21/9"
              priority
              zoomOnHover={false}
            />
          </div>

          <section className="mt-14 grid gap-8 lg:grid-cols-12">
            <Card className="p-7 sm:p-9 lg:col-span-12">
              <h2 className="ds-eyebrow">Présentation</h2>
              <p className="ds-body mt-3 text-[var(--color-text-primary)]!">
                {service.overview}
              </p>
            </Card>

            <Card className="p-7 sm:p-8 lg:col-span-6">
              <h2 className="ds-eyebrow">Prestations &amp; Livrables</h2>
              <ul className="mt-5 space-y-3">
                {service.deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm font-medium text-[var(--color-text-primary)]"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card variant="subtle" className="p-7 sm:p-8 lg:col-span-6">
              <h2 className="ds-eyebrow">Résultats attendus</h2>
              <ul className="mt-5 space-y-3">
                {service.benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-3 text-sm font-medium text-[var(--color-text-primary)]"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[var(--color-primary)] shadow-[var(--shadow-sm)]">
                      <Sparkles className="h-3 w-3" />
                    </span>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </section>

          {relatedProjects.length > 0 && (
            <section className="mt-16 border-t border-[var(--color-border)] pt-12">
              <div className="mb-8 flex items-end justify-between gap-4">
                <div>
                  <p className="ds-eyebrow">Réalisations associées</p>
                  <h2 className="ds-h3 mt-2">Exemples concrets</h2>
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

          <div className="mt-16">
            <CTABanner
              title={`Un besoin en ${service.tag.toLowerCase()} ?`}
              description="Discutons de votre contexte pour définir une architecture fiable et adaptée à vos objectifs."
              primaryLabel="Demander un devis"
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
