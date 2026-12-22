"use client";

import { useState } from "react";
import { FolderKanban, Search } from "lucide-react";
import { Button, EmptyState, Tabs } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import {
  FeaturedProjectCard,
  ProjectCard,
  type ProjectSummary,
} from "./ProjectCard";

export function ProjectsFilterGrid({ projects }: { projects: ProjectSummary[] }) {
  const categories = [
    "Tout",
    ...Array.from(new Set(projects.map((p) => p.category))),
  ];
  const [active, setActive] = useState("Tout");
  const [query, setQuery] = useState("");

  const showFeatured =
    active === "Tout" && !query.trim() && projects.length > 0;
  const featuredProject = showFeatured ? projects[0] : null;
  const pool = showFeatured ? projects.slice(1) : projects;

  const filtered = pool.filter((p) => {
    const matchesCategory = active === "Tout" || p.category === active;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.client.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="space-y-10">
      {featuredProject && (
        <Reveal>
          <FeaturedProjectCard project={featuredProject} />
        </Reveal>
      )}

      <div>
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <Tabs
            items={categories.map((cat) => ({ value: cat, label: cat }))}
            value={active}
            onChange={setActive}
            ariaLabel="Filtrer les réalisations par catégorie"
          />

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un projet..."
              aria-label="Rechercher un projet"
              className="w-full rounded-full border border-[var(--color-border)] bg-white py-2 pl-9 pr-4 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-colors focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 && !featuredProject ? (
          <EmptyState
            icon={<FolderKanban className="h-5 w-5" />}
            title="Aucune réalisation trouvée"
            description="Aucun projet ne correspond à votre filtre actuel. Essayez une autre catégorie ou réinitialisez la recherche."
            action={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setActive("Tout");
                  setQuery("");
                }}
              >
                Réinitialiser les filtres
              </Button>
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project, idx) => (
              <Reveal key={project.id} delayMs={(idx % 3) * 60}>
                <ProjectCard project={project} surface="white" />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
