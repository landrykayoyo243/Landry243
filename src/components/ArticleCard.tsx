import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge, ButtonLink } from "@/components/ui";
import { CoverImage } from "@/components/CoverImage";
import { resolveArticleCover } from "@/lib/covers";

export interface ArticleSummary {
  id: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  readTime: string;
  coverImage?: string | null;
  publishedAt?: Date | string | null;
}

function formatArticleDate(date?: Date | string | null): string | null {
  if (!date) return null;
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function FeaturedArticleCard({ article }: { article: ArticleSummary }) {
  const coverSrc = resolveArticleCover(
    article.slug,
    article.category,
    article.coverImage
  );
  const formattedDate = formatArticleDate(article.publishedAt);

  return (
    <div className="group grid overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white shadow-[var(--shadow-sm)] transition-all duration-300 ease-out hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-md)] lg:grid-cols-12">
      <Link
        href={`/blog/${article.slug}`}
        className="relative block overflow-hidden border-b border-[var(--color-border)] lg:col-span-7 lg:border-b-0 lg:border-r"
      >
        <CoverImage
          src={coverSrc}
          alt={article.title}
          ratio="16/10"
          priority
          className="h-full"
        />
        <div className="absolute left-4 top-4">
          <Badge variant="dark" className="shadow-xs">
            {article.category}
          </Badge>
        </div>
      </Link>

      <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-5 lg:p-10">
        <div>
          <p className="text-xs font-semibold text-[var(--color-primary)]">
            {formattedDate ? `${formattedDate} · ` : ""}
            {article.readTime} de lecture
          </p>
          <Link href={`/blog/${article.slug}`}>
            <h2 className="ds-h2 mt-3 transition-colors group-hover:text-[var(--color-primary)]">
              {article.title}
            </h2>
          </Link>
          <p className="ds-body mt-4 line-clamp-4">{article.excerpt}</p>
        </div>

        <div className="mt-7 pt-2">
          <ButtonLink href={`/blog/${article.slug}`} variant="primary" size="md">
            Lire l&apos;article
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}

export function ArticleCard({
  article,
  priority = false,
}: {
  article: ArticleSummary;
  priority?: boolean;
}) {
  const coverSrc = resolveArticleCover(
    article.slug,
    article.category,
    article.coverImage
  );
  const formattedDate = formatArticleDate(article.publishedAt);

  return (
    <Link
      href={`/blog/${article.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white shadow-[var(--shadow-sm)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-md)]"
    >
      <div className="relative border-b border-[var(--color-border)]">
        <CoverImage
          src={coverSrc}
          alt={article.title}
          ratio="16/10"
          priority={priority}
        />
        <div className="absolute left-3.5 top-3.5">
          <Badge variant="dark" className="shadow-xs">
            {article.category}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
        <div>
          <p className="text-xs font-medium text-[var(--color-primary)]">
            {formattedDate ? `${formattedDate} · ` : ""}
            {article.readTime} de lecture
          </p>
          <h3 className="ds-h4 mt-2.5 transition-colors group-hover:text-[var(--color-primary)]">
            {article.title}
          </h3>
          <p className="ds-body-sm mt-2.5 line-clamp-3">{article.excerpt}</p>
        </div>
        <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)]">
          Lire l&apos;article
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </Link>
  );
}
