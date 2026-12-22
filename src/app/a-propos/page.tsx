import type { Metadata } from "next";
import { ArrowRight, Briefcase, MapPin } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHeader } from "@/components/PageHeader";
import { SectionHeader } from "@/components/SectionHeader";
import { ProjectCard } from "@/components/ProjectCard";
import { CTABanner } from "@/components/CTABanner";
import { Badge, ButtonLink, Card } from "@/components/ui";
import {
  aboutContent,
  experiencesFallback,
  siteProfile,
  skillsList,
} from "@/data/site";
import { getPublishedProjects } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 60;

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "À propos — Landry Kayoyo",
    description: aboutContent.intro,
    path: "/a-propos",
    image: siteProfile.portraitImage,
  });
}

export default async function AProposPage() {
  const featuredProjects = await getPublishedProjects(2);
  const experiences = experiencesFallback;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <Navbar />

      <main className="flex-1">
        <PageHeader
          eyebrow="À propos"
          titleLead={aboutContent.titleLead}
          titleAccent={aboutContent.titleAccent}
          subtitle={aboutContent.intro}
        />

        {/* 1. Présentation & Portrait */}
        <section className="ds-section bg-white">
          <div className="ds-container grid items-center gap-12 md:grid-cols-12 lg:gap-16">
            <div className="mx-auto w-full max-w-[320px] md:col-span-5">
              <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] shadow-[var(--shadow-md)]">
                <img
                  src={siteProfile.portraitImage}
                  alt={siteProfile.name}
                  width={580}
                  height={725}
                  className="aspect-[4/5] w-full object-cover object-top"
                />
              </div>
              <p className="ds-caption mt-3.5 text-center font-medium">
                {siteProfile.name} · {siteProfile.location}
              </p>
            </div>

            <div className="space-y-6 md:col-span-7">
              <SectionHeader
                eyebrow="Profil"
                titleLead="Landry"
                titleAccent="Kayoyo."
              />
              <div className="space-y-4">
                {aboutContent.founderParagraphs.map((para, i) => (
                  <p key={i} className="ds-body">
                    {para}
                  </p>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <ButtonLink href="/services" variant="primary" size="lg">
                  Découvrir les services
                  <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink href="/contact" variant="outline" size="lg">
                  Prendre contact
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Parcours professionnel (Chronologie éditoriale) */}
        <section className="ds-section border-y border-[var(--color-border)] bg-[var(--color-bg-subtle)]/50">
          <div className="ds-container">
            <SectionHeader
              eyebrow="Expérience"
              titleLead="Parcours"
              titleAccent="professionnel."
            />

            <div className="relative mt-10 space-y-6 before:absolute before:bottom-4 before:left-[15px] before:top-4 before:w-px before:bg-[var(--color-border-strong)] sm:before:left-[175px]">
              {experiences.map((exp, idx) => (
                <div
                  key={`${exp.organization}-${idx}`}
                  className="relative flex flex-col gap-3 pl-10 sm:flex-row sm:gap-10 sm:pl-0"
                >
                  {/* Timeline Dot */}
                  <span
                    aria-hidden
                    className="absolute left-[10px] top-6 h-[11px] w-[11px] rounded-full border-2 border-[var(--color-primary)] bg-white sm:left-[170px]"
                  />

                  {/* Period & Location Column */}
                  <div className="shrink-0 pt-1 sm:w-[150px] sm:pt-5 sm:text-right">
                    <p className="text-xs font-semibold text-[var(--color-primary)]">
                      {exp.period}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-[var(--color-text-muted)] sm:justify-end">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span>{exp.location}</span>
                    </p>
                  </div>

                  {/* Experience Card */}
                  <Card className="flex-1 p-6 sm:p-7">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="ds-h4">{exp.role}</h3>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)]">
                        <Briefcase className="h-3.5 w-3.5" />
                        {exp.organization}
                      </span>
                    </div>

                    <p className="ds-body-sm mt-3">{exp.description}</p>

                    {exp.highlights.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-2 border-t border-[var(--color-border)] pt-4">
                        {exp.highlights.map((item) => (
                          <li key={item}>
                            <Badge variant="neutral">{item}</Badge>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Approche & Compétences */}
        <section className="ds-section bg-white">
          <div className="ds-container space-y-16">
            <div>
              <SectionHeader
                eyebrow="Méthode"
                titleLead="Principes"
                titleAccent="d'intervention."
              />
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {aboutContent.principles.map((p, idx) => (
                  <Card key={p.title} variant="subtle" className="p-7">
                    <span className="text-xs font-semibold text-[var(--color-primary)]">
                      0{idx + 1}
                    </span>
                    <h3 className="ds-h4 mt-3">{p.title}</h3>
                    <p className="ds-body-sm mt-2">{p.text}</p>
                  </Card>
                ))}
              </div>
            </div>

            <div>
              <SectionHeader
                eyebrow="Savoir-faire"
                titleLead="Domaines"
                titleAccent="techniques."
                actionHref="/services"
                actionLabel="Voir les services"
              />
              <Card className="mt-10 grid divide-y divide-[var(--color-border)] overflow-hidden sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
                {skillsList.map((group, idx) => (
                  <div
                    key={group.category}
                    className={`p-6 sm:p-7 ${
                      idx < skillsList.length - 1
                        ? "sm:border-r sm:border-[var(--color-border)]"
                        : ""
                    } ${idx < 2 ? "sm:border-b sm:border-[var(--color-border)] lg:border-b-0" : ""}`}
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                      0{idx + 1}
                    </p>
                    <h3 className="ds-h4 mt-1.5">{group.category}</h3>
                    <ul className="mt-4 space-y-2.5">
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2.5 text-sm text-[var(--color-text-secondary)]"
                        >
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-primary)]"
                            aria-hidden
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </Card>
            </div>
          </div>
        </section>

        {/* 4. Réalisations sélectionnées & CTA */}
        <section className="ds-section border-t border-[var(--color-border)] bg-[var(--color-bg-subtle)]/50">
          <div className="ds-container">
            {featuredProjects.length > 0 && (
              <div className="mb-14">
                <div className="mb-10">
                  <SectionHeader
                    eyebrow="Réalisations"
                    titleLead="Projets"
                    titleAccent="récents."
                    actionHref="/projets"
                    actionLabel="Toutes les réalisations"
                  />
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                  {featuredProjects.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              </div>
            )}

            <CTABanner />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
