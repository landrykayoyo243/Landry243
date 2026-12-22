import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CoverImage } from "@/components/CoverImage";
import { ProjectCard } from "@/components/ProjectCard";
import { ShareButton } from "@/components/ShareButton";
import { CTABanner } from "@/components/CTABanner";
import { LandrySignature } from "@/components/LandrySignature";
import { Badge, Breadcrumbs, ButtonLink, Card } from "@/components/ui";
import { resolveProjectCover } from "@/lib/covers";
import { buildPageMetadata } from "@/lib/seo";
import { sanitizeRichHtml } from "@/lib/sanitize";
import { extractTocAndInjectIds } from "@/lib/toc";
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
  const related = allProjects
    .filter((p) => p.slug !== project.slug)
    .slice(0, 3);
  const coverSrc = resolveProjectCover(
    project.slug,
    project.category,
    project.coverImage
  );

  const hasRichContent = Boolean(project.content && project.content.trim().length > 0);
  const { htmlWithIds, headings } = hasRichContent
    ? extractTocAndInjectIds(sanitizeRichHtml(project.content))
    : { htmlWithIds: "", headings: [] };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <Navbar />

      <main className="flex-1 py-6 sm:py-12">
        {/* Top Navigation Row */}
        <div className="mx-auto max-w-5xl px-5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <Breadcrumbs
              className="hidden sm:flex"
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
        </div>

        {/* Editorial Header (left-aligned on mobile, centered on desktop) */}
        <header className="mx-auto mt-6 max-w-3xl px-5 text-left sm:mt-10 sm:px-6 sm:text-center">
          <Badge variant="accent">{project.category}</Badge>

          <h1 className="ds-h1 mt-3.5">{project.title}</h1>

          <p className="ds-body mt-3.5 max-w-2xl sm:mx-auto">{project.summary}</p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-[var(--color-text-secondary)] sm:justify-center">
            <div className="flex items-center gap-2.5">
              <span>{project.client}</span>
              <span className="text-[var(--color-border-strong)]">·</span>
              <span>{project.year}</span>
            </div>
            <div className="flex items-center gap-2.5">
              {project.liveUrl && (
                <ButtonLink href={project.liveUrl} external size="sm">
                  Voir en ligne
                  <ExternalLink className="h-3.5 w-3.5" />
                </ButtonLink>
              )}
              <ShareButton title={project.title} summary={project.summary} />
            </div>
          </div>
        </header>

        {/* Wide 16:9 Cover */}
        <figure className="mx-auto mt-7 max-w-4xl px-5 sm:mt-10 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] shadow-[var(--shadow-md)]">
            <CoverImage
              src={coverSrc}
              alt={project.title}
              ratio="16/9"
              priority
              zoomOnHover={false}
            />
          </div>
        </figure>

        {/* Reading Layout: Sticky TOC (Desktop) + 720px Case Study Column */}
        <div className="mx-auto mt-12 max-w-5xl px-5 sm:px-6 lg:px-8">
          <div
            className={
              headings.length > 0
                ? "grid items-start gap-12 lg:grid-cols-[220px_minmax(0,720px)] lg:justify-center"
                : "mx-auto max-w-[720px]"
            }
          >
            {headings.length > 0 && (
              <aside
                aria-label="Sommaire"
                className="sticky top-24 hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/50 p-5 lg:block"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                  Sommaire
                </p>
                <nav className="mt-3 space-y-2">
                  {headings.map((h) => (
                    <a
                      key={h.id}
                      href={`#${h.id}`}
                      className={`block text-xs leading-snug text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-primary)] ${
                        h.level === 3 ? "pl-3 text-[11px]" : "font-medium"
                      }`}
                    >
                      {h.text}
                    </a>
                  ))}
                </nav>
              </aside>
            )}

            <article className="min-w-0 space-y-6">
              {hasRichContent ? (
                <div
                  className="tiptap-prose text-[var(--color-text-primary)]"
                  dangerouslySetInnerHTML={{ __html: htmlWithIds }}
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
                <Card className="p-6 sm:p-7">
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

              <div className="mt-8 border-t border-[var(--color-border)] pt-4">
                <LandrySignature size="sm" />
              </div>

              <div className="mt-10">
                <CTABanner
                  title="Un besoin similaire pour votre organisation ?"
                  description="Parlons de votre architecture, de votre sécurité ou de votre application web."
                />
              </div>
            </article>
          </div>
        </div>

        {/* Related Projects (3-column editorial grid) */}
        {related.length > 0 && (
          <section className="mx-auto mt-16 max-w-6xl border-t border-[var(--color-border)] px-5 pt-14 sm:px-6 lg:px-8">
            <h2 className="ds-h3 mb-8">Autres réalisations</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProjectCard key={item.id} project={item} surface="white" />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
