import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHeader } from "@/components/PageHeader";
import { ProjectsFilterGrid } from "@/components/ProjectsFilterGrid";
import { getPublishedProjects } from "@/lib/queries";

export const revalidate = 60;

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
