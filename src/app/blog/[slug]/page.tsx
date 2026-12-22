import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CoverImage } from "@/components/CoverImage";
import { ArticleCard } from "@/components/ArticleCard";
import { ShareButton } from "@/components/ShareButton";
import { CTABanner } from "@/components/CTABanner";
import { LandrySignature } from "@/components/LandrySignature";
import { Badge, Breadcrumbs } from "@/components/ui";
import { siteProfile } from "@/data/site";
import { resolveArticleCover } from "@/lib/covers";
import { buildPageMetadata } from "@/lib/seo";
import { sanitizeRichHtml } from "@/lib/sanitize";
import { extractTocAndInjectIds, type TocHeading } from "@/lib/toc";
import { getArticleBySlug, getPublishedArticles } from "@/lib/queries";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article || !article.published) {
    return {};
  }
  const coverSrc = resolveArticleCover(
    article.slug,
    article.category,
    article.coverImage
  );
  return buildPageMetadata({
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    path: `/blog/${article.slug}`,
    canonical: article.canonicalUrl,
    image: article.ogImage || coverSrc,
    type: "article",
    publishedTime: article.publishedAt?.toISOString(),
  });
}

function formatDate(date?: Date | string | null): string | null {
  if (!date) return null;
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

function prepareArticleContent(content: string): {
  isHtml: boolean;
  htmlWithIds: string;
  headings: TocHeading[];
} {
  if (/<[a-z][\s\S]*>/i.test(content)) {
    const clean = sanitizeRichHtml(content);
    return { isHtml: true, ...extractTocAndInjectIds(clean) };
  }
  return { isHtml: false, htmlWithIds: "", headings: [] };
}

function renderPlainBlocks(content: string) {
  const blocks = content.split(/\n\n+/);
  return blocks.map((block, index) => {
    const trimmed = block.trim();
    if (trimmed.startsWith("### ")) {
      return (
        <h2 key={index} className="ds-h3 pt-4 text-[var(--color-text-primary)]!">
          {trimmed.replace(/^###\s+/, "")}
        </h2>
      );
    }

    const lines = trimmed.split("\n");
    const isList = lines.every((line) => line.trim().startsWith("- "));
    if (isList) {
      return (
        <ul key={index} className="list-disc space-y-2 pl-5">
          {lines.map((line, i) => (
            <li key={i} className="ds-body text-[var(--color-text-primary)]!">
              {line.replace(/^-\s+/, "").replace(/\*\*/g, "")}
            </li>
          ))}
        </ul>
      );
    }

    return (
      <p key={index} className="ds-body text-[var(--color-text-primary)]!">
        {trimmed}
      </p>
    );
  });
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article || !article.published) {
    notFound();
  }

  const others = (await getPublishedArticles())
    .filter((a) => a.slug !== article.slug)
    .slice(0, 3);

  const coverSrc = resolveArticleCover(
    article.slug,
    article.category,
    article.coverImage
  );
  const formattedDate = formatDate(article.publishedAt);
  const { isHtml, htmlWithIds, headings } = prepareArticleContent(article.content);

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
                { label: "Blog", href: "/blog" },
                { label: article.title },
              ]}
            />
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)] transition-colors hover:text-[var(--color-primary-hover)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Retour au blog
            </Link>
          </div>
        </div>

        {/* Editorial Header (left-aligned on mobile like Natacha, centered on desktop) */}
        <header className="mx-auto mt-6 max-w-3xl px-5 text-left sm:mt-10 sm:px-6 sm:text-center">
          <Badge variant="accent">{article.category}</Badge>

          <h1 className="ds-h1 mt-3.5">{article.title}</h1>

          <p className="ds-body mt-3.5 max-w-2xl sm:mx-auto">{article.excerpt}</p>

          <div className="mt-6 flex items-center justify-between gap-3 sm:mt-7 sm:justify-center sm:gap-5">
            <div className="flex items-center gap-3 text-left">
              <img
                src={siteProfile.portraitImage}
                alt={siteProfile.name}
                className="h-10 w-10 shrink-0 rounded-full border border-[var(--color-border)] object-cover object-top sm:h-11 sm:w-11"
              />
              <div>
                <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                  {siteProfile.name}
                </p>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  {formattedDate ? `Publié le ${formattedDate} · ` : ""}
                  {article.readTime} de lecture
                </p>
              </div>
            </div>

            <ShareButton title={article.title} summary={article.excerpt} />
          </div>
        </header>

        {/* Wide 16:9 Cover */}
        <figure className="mx-auto mt-7 max-w-4xl px-5 sm:mt-10 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] shadow-[var(--shadow-md)]">
            <CoverImage
              src={coverSrc}
              alt={article.title}
              ratio="16/9"
              priority
              zoomOnHover={false}
            />
          </div>
        </figure>

        {/* Reading Layout: Sticky TOC (Desktop) + 720px Article Column */}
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

            <article className="min-w-0">
              {isHtml ? (
                <div
                  className="tiptap-prose text-[var(--color-text-primary)]"
                  dangerouslySetInnerHTML={{ __html: htmlWithIds }}
                />
              ) : (
                <div className="space-y-5">{renderPlainBlocks(article.content)}</div>
              )}

              <div className="mt-8 border-t border-[var(--color-border)] pt-4">
                <LandrySignature size="sm" />
              </div>

              <div className="mt-10">
                <CTABanner
                  title="Un projet ou une question technique ?"
                  description="Discutons de votre infrastructure, de votre sécurité ou de votre application."
                />
              </div>
            </article>
          </div>
        </div>

        {/* Related Articles (3-column editorial grid) */}
        {others.length > 0 && (
          <section className="mx-auto mt-16 max-w-6xl border-t border-[var(--color-border)] px-5 pt-14 sm:px-6 lg:px-8">
            <h2 className="ds-h3 mb-8">À lire également</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {others.map((item) => (
                <ArticleCard key={item.id} article={item} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
