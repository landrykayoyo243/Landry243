import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CoverImage } from "@/components/CoverImage";
import { ProjectCard } from "@/components/ProjectCard";
import { CTABanner } from "@/components/CTABanner";
import { Badge, Breadcrumbs, ButtonLink, Card } from "@/components/ui";
import { resolveProjectCover } from "@/lib/covers";
import { buildPageMetadata } from "@/lib/seo";
import { sanitizeRichHtml } from "@/lib/sanitize";
import { getProjectBySlug, getPublishedProjects } from "@/lib/queries";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project || !project.published) {
    return {};
  }
  const coverSrc = resolveProjectCover(
    project.slug,
    project.category,
    project.coverImage
  );
  return buildPageMetadata({
    title: project.seoTitle || project.title,
    description: project.seoDescription || project.summary,
    path: `/projets/${project.slug}`,
    image: project.ogImage || coverSrc,
    type: "article",
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project || !project.published) {
    notFound();
  }

  const allProjects = await getPublishedProjects();
  const related = allProjects.filter((p) => p.slug !== project.slug).slice(0, 2);
  const coverSrc = resolveProjectCover(
    project.slug,
    project.category,
    project.coverImage
  );

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <Navbar />

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Breadcrumbs
              items={[
                { label: "Accueil", href: "/" },
                { label: "Réalisations", href: "/projets" },
                { label: project.title },
              ]}
            />
            <Link
              href="/projets"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)] transition-colors hover:text-[var(--color-primary-hover)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Retour aux réalisations
            </Link>
          </div>

          <header className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <Badge variant="accent">{project.category}</Badge>
              <span className="font-medium text-[var(--color-text-secondary)]">
                {project.year}
              </span>
              <span className="text-[var(--color-border-strong)]">·</span>
              <span className="font-medium text-[var(--color-text-secondary)]">
                {project.client}
              </span>
            </div>

            <h1 className="ds-h1">{project.title}</h1>

            <p className="ds-body">{project.summary}</p>

            {project.liveUrl && (
              <div className="pt-2">
                <ButtonLink href={project.liveUrl} external size="sm">
                  Voir le projet en ligne
                  <ExternalLink className="h-3.5 w-3.5" />
                </ButtonLink>
              </div>
            )}
          </header>

          <div className="mt-10 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] shadow-[var(--shadow-md)]">
            <CoverImage
              src={coverSrc}
              alt={project.title}
              ratio="16/9"
              priority
              zoomOnHover={false}
            />
          </div>

          <div className="mt-10 space-y-6">
            {project.content && project.content.trim().length > 0 ? (
              <div
                className="tiptap-prose text-[var(--color-text-primary)]"
                dangerouslySetInnerHTML={{
                  __html: sanitizeRichHtml(project.content),
                }}
              />
            ) : (
              <>
                <Card className="p-7 sm:p-8">
                  <h2 className="ds-eyebrow">Contexte &amp; Objectifs</h2>
                  <p className="ds-body mt-3 text-[var(--color-text-primary)]!">
                    {project.challenge}
                  </p>
                </Card>

                <Card className="p-7 sm:p-8">
                  <h2 className="ds-eyebrow">Approche &amp; Travail réalisé</h2>
                  <p className="ds-body mt-3 text-[var(--color-text-primary)]!">
                    {project.solution}
                  </p>
                </Card>

                {project.impact && (
                  <Card variant="subtle" className="p-7 sm:p-8">
                    <h2 className="ds-eyebrow">Résultats &amp; Impact</h2>
                    <p className="ds-body mt-3 font-medium text-[var(--color-text-primary)]!">
                      {project.impact}
                    </p>
                  </Card>
                )}
              </>
            )}

            {project.techStack.length > 0 && (
              <Card className="p-7 sm:p-8">
                <h2 className="ds-eyebrow text-[var(--color-text-muted)]!">
                  Technologies &amp; Outils
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <Badge key={tech} variant="neutral" className="px-3.5 py-1 text-xs">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </Card>
            )}
          </div>

          <div className="mt-14">
            <CTABanner
              title="Un besoin similaire ?"
              description="Vous avez un projet de réseau, de sécurité ou d'application web ? Échangeons sur votre besoin."
              primaryLabel="Demander un devis"
              whatsappText={`Bonjour Landry Net, je vous contacte au sujet du projet : ${project.title}`}
            />
          </div>

          {related.length > 0 && (
            <div className="mt-16 border-t border-[var(--color-border)] pt-12">
              <h3 className="ds-h3 mb-6">Projets similaires</h3>
              <div className="grid gap-6 sm:grid-cols-2">
                {related.map((item) => (
                  <ProjectCard key={item.id} project={item} />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
