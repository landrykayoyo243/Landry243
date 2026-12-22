import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui";
import { CoverImage } from "@/components/CoverImage";
import { resolveProjectCover } from "@/lib/covers";

export interface ProjectSummary {
  id: number;
  slug: string;
  title: string;
  client: string;
  category: string;
  year: string;
  summary: string;
  techStack: string[];
  coverImage?: string | null;
}

export function ProjectCard({
  project,
  surface = "white",
  priority = false,
}: {
  project: ProjectSummary;
  surface?: "white" | "subtle";
  priority?: boolean;
}) {
  const coverSrc = resolveProjectCover(
    project.slug,
    project.category,
    project.coverImage
  );

  return (
    <Link
      href={`/projets/${project.slug}`}
      className={`group flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] shadow-[var(--shadow-sm)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:bg-white hover:shadow-[var(--shadow-md)] ${
        surface === "white" ? "bg-white" : "bg-[var(--color-bg-subtle)]"
      }`}
    >
      <CoverImage
        src={coverSrc}
        alt={project.title}
        ratio="16/10"
        priority={priority}
        className="border-b border-[var(--color-border)]"
      />

      <div className="flex flex-1 flex-col justify-between p-7 sm:p-8">
        <div>
          <div className="flex items-center justify-between text-xs">
            <Badge variant="accent">{project.category}</Badge>
            <span className="ds-caption font-medium">{project.year}</span>
          </div>
          <h3 className="ds-h3 mt-4 transition-colors group-hover:text-[var(--color-primary)]">
            {project.title}
          </h3>
          <p className="mt-1.5 text-xs font-medium text-[var(--color-text-muted)]">
            {project.client}
          </p>
          <p className="ds-body-sm mt-3 line-clamp-2">{project.summary}</p>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4 border-t border-[var(--color-border)] pt-5">
          <div className="flex flex-wrap gap-1.5">
            {project.techStack.slice(0, 3).map((tech) => (
              <Badge key={tech} variant="neutral">
                {tech}
              </Badge>
            ))}
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--color-primary)]">
            Voir l&apos;étude
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
