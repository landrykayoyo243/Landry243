"use client";

import { useState } from "react";
import { FileText, Search } from "lucide-react";
import { Button, EmptyState, Pagination, Tabs } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import {
  ArticleCard,
  FeaturedArticleCard,
  type ArticleSummary,
} from "./ArticleCard";

const PAGE_SIZE = 6;

export function BlogFilterGrid({ articles }: { articles: ArticleSummary[] }) {
  const categories = [
    "Tout",
    ...Array.from(new Set(articles.map((a) => a.category))),
  ];
  const [active, setActive] = useState("Tout");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const showFeatured =
    active === "Tout" && !query.trim() && page === 1 && articles.length > 0;
  const featuredArticle = showFeatured ? articles[0] : null;
  const pool = showFeatured ? articles.slice(1) : articles;

  const filtered = pool.filter((a) => {
    const matchesCat = active === "Tout" || a.category === active;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.excerpt.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  function handleCategoryChange(cat: string) {
    setActive(cat);
    setPage(1);
  }

  function handleQueryChange(val: string) {
    setQuery(val);
    setPage(1);
  }

  return (
    <div className="space-y-10">
      {featuredArticle && (
        <Reveal>
          <FeaturedArticleCard article={featuredArticle} />
        </Reveal>
      )}

      <div>
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <Tabs
            items={categories.map((cat) => ({ value: cat, label: cat }))}
            value={active}
            onChange={handleCategoryChange}
            ariaLabel="Filtrer les articles par catégorie"
          />

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Rechercher un article..."
              aria-label="Rechercher un article"
              className="w-full rounded-full border border-[var(--color-border)] bg-white py-2 pl-9 pr-4 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-colors focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>
        </div>

        {paginated.length === 0 && !featuredArticle ? (
          <EmptyState
            icon={<FileText className="h-5 w-5" />}
            title="Aucun article trouvé"
            description="Aucun article ne correspond à votre recherche. Essayez un autre mot-clé ou réinitialisez les filtres."
            action={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setActive("Tout");
                  setQuery("");
                  setPage(1);
                }}
              >
                Réinitialiser les filtres
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {paginated.map((article, idx) => (
                <Reveal key={article.id} delayMs={(idx % 3) * 60}>
                  <ArticleCard article={article} />
                </Reveal>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-12 flex justify-center">
                <Pagination
                  page={safePage}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
