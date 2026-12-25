import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHeader } from "@/components/PageHeader";
import { ProjectsFilterGrid } from "@/components/ProjectsFilterGrid";
import { getPublishedProjects } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 60;

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "Réalisations",
    description:
      "Sélection de réalisations en administration systèmes & réseaux, cybersécurité et développement d'applications web.",
    path: "/projets",
    image: "/images/projects/reseau-haute-disponibilite.jpg",
  });
}

export default async function ProjetsPage() {
  const projects = await getPublishedProjects();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <Navbar />

      <main className="flex-1">
        <PageHeader
          eyebrow="Réalisations"
          titleLead="Projets et études"
          titleAccent="de cas."
          subtitle="Sélection de réalisations en administration systèmes & réseaux, cybersécurité et développement d'applications web."
        />

        <section className="ds-section">
          <div className="ds-container">
            <ProjectsFilterGrid projects={projects} />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
