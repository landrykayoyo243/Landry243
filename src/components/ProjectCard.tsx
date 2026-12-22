import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge, ButtonLink } from "@/components/ui";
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

export function FeaturedProjectCard({ project }: { project: ProjectSummary }) {
  const coverSrc = resolveProjectCover(
    project.slug,
    project.category,
    project.coverImage
  );

  return (
    <div className="group grid overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white shadow-[var(--shadow-sm)] transition-all duration-300 ease-out hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-md)] lg:grid-cols-12">
      <Link
        href={`/projets/${project.slug}`}
        className="relative block overflow-hidden border-b border-[var(--color-border)] lg:col-span-7 lg:border-b-0 lg:border-r"
      >
        <CoverImage
          src={coverSrc}
          alt={project.title}
          ratio="16/10"
          priority
          className="h-full"
        />
        <div className="absolute left-4 top-4">
          <Badge variant="dark" className="shadow-xs">
            {project.category}
          </Badge>
        </div>
      </Link>

      <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-5 lg:p-10">
        <div>
          <p className="text-xs font-semibold text-[var(--color-primary)]">
            {project.year} · {project.client}
          </p>
          <Link href={`/projets/${project.slug}`}>
            <h2 className="ds-h2 mt-3 transition-colors group-hover:text-[var(--color-primary)]">
              {project.title}
            </h2>
          </Link>
          <p className="ds-body mt-4 line-clamp-4">{project.summary}</p>
        </div>

        <div className="mt-7 pt-2">
          <ButtonLink href={`/projets/${project.slug}`} variant="primary" size="md">
            Voir l&apos;étude de cas
            <ArrowUpRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      </div>
    </div>
  );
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
      className={`group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] shadow-[var(--shadow-sm)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:bg-white hover:shadow-[var(--shadow-md)] ${
        surface === "white" ? "bg-white" : "bg-[var(--color-bg-subtle)]"
      }`}
    >
      <div className="relative border-b border-[var(--color-border)]">
        <CoverImage
          src={coverSrc}
          alt={project.title}
          ratio="16/10"
          priority={priority}
        />
        <div className="absolute left-3.5 top-3.5">
          <Badge variant="dark" className="shadow-xs">
            {project.category}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
        <div>
          <p className="text-xs font-medium text-[var(--color-primary)]">
            {project.year} · {project.client}
          </p>
          <h3 className="ds-h4 mt-2.5 transition-colors group-hover:text-[var(--color-primary)]">
            {project.title}
          </h3>
          <p className="ds-body-sm mt-2.5 line-clamp-3">{project.summary}</p>
        </div>

        <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)]">
          Voir l&apos;étude
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </div>
      </div>
    </Link>
  );
}
