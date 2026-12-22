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
import { Badge, Breadcrumbs } from "@/components/ui";
import { resolveArticleCover } from "@/lib/covers";
import { buildPageMetadata } from "@/lib/seo";
import { sanitizeRichHtml } from "@/lib/sanitize";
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

function renderFormattedContent(content: string) {
  if (/<[a-z][\s\S]*>/i.test(content)) {
    const clean = sanitizeRichHtml(content);
    return (
      <div
        className="tiptap-prose text-[var(--color-text-primary)]"
        dangerouslySetInnerHTML={{ __html: clean }}
      />
    );
  }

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
        <ul key={index} className="space-y-2 pl-5 list-disc">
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
    .slice(0, 2);

  const coverSrc = resolveArticleCover(
    article.slug,
    article.category,
    article.coverImage
  );
  const formattedDate = formatDate(article.publishedAt);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <Navbar />

      <main className="flex-1 py-12 sm:py-16">
        <article className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Breadcrumbs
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

          <header className="mt-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge variant="accent">{article.category}</Badge>
                {formattedDate && (
                  <span className="ds-caption font-medium">{formattedDate}</span>
                )}
                <span className="text-[var(--color-border-strong)]">·</span>
                <span className="ds-caption font-medium">
                  {article.readTime} de lecture
                </span>
              </div>

              <div className="shrink-0">
                <ShareButton title={article.title} summary={article.excerpt} />
              </div>
            </div>

            <h1 className="ds-h1">{article.title}</h1>

            <p className="ds-body">{article.excerpt}</p>
          </header>

          <div className="mt-10 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] shadow-[var(--shadow-md)]">
            <CoverImage
              src={coverSrc}
              alt={article.title}
              ratio="16/9"
              priority
              zoomOnHover={false}
            />
          </div>

          <div className="mt-10">
            <div className="space-y-5">{renderFormattedContent(article.content)}</div>
          </div>

          <div className="mt-12">
            <CTABanner
              title="Un projet ou une question technique ?"
              description="Discutons de votre infrastructure, de votre sécurité ou de votre application."
            />
          </div>

          {others.length > 0 && (
            <div className="mt-16 border-t border-[var(--color-border)] pt-12">
              <h2 className="ds-h3 mb-6">À lire également</h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {others.map((item) => (
                  <ArticleCard key={item.id} article={item} />
                ))}
              </div>
            </div>
          )}
        </article>
      </main>

      <Footer />
    </div>
  );
}
