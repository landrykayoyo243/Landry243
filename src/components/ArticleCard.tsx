import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui";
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
      className="group flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white shadow-[var(--shadow-sm)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-md)]"
    >
      <CoverImage
        src={coverSrc}
        alt={article.title}
        ratio="16/10"
        priority={priority}
        className="border-b border-[var(--color-border)]"
      />

      <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
        <div>
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <Badge variant="accent">{article.category}</Badge>
            <span className="ds-caption font-medium">
              {formattedDate ? `${formattedDate} · ` : ""}
              {article.readTime}
            </span>
          </div>
          <h3 className="ds-h4 transition-colors group-hover:text-[var(--color-primary)]">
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
