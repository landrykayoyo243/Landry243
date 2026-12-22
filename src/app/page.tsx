import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  MapPin,
  Server,
  ShieldCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SectionHeader } from "@/components/SectionHeader";
import { ProjectCard } from "@/components/ProjectCard";
import { CoverImage } from "@/components/CoverImage";
import { ContactSection } from "@/components/ContactSection";
import { Reveal } from "@/components/Reveal";
import { TechMarquee } from "@/components/TechMarquee";
import { Badge, ButtonLink, Card } from "@/components/ui";
import {
  aboutContent,
  servicesList,
  siteProfile,
} from "@/data/site";
import { resolveProjectCover } from "@/lib/covers";
import { getPublishedProjects, getSiteProfile } from "@/lib/queries";

export const revalidate = 60;

const pillarIcons = {
  network: Server,
  shield: ShieldCheck,
  code: Code2,
  wrench: Server,
} as const;

export default async function HomePage() {
  const [featuredProjects, liveProfile] = await Promise.all([
    getPublishedProjects(3),
    getSiteProfile(),
  ]);

  const pillars = servicesList.slice(0, 3);
  const leadProject = featuredProjects[0];
  const secondaryProjects = featuredProjects.slice(1);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <Navbar />

      <main className="flex-1">
        {/* 1. HERO + ENVIRONNEMENTS */}
        <section className="relative overflow-hidden border-b border-[var(--color-border)] bg-white">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[440px] bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(26,75,255,0.08),transparent)]"
            aria-hidden
          />

          <div className="ds-container relative pb-14 pt-12 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="space-y-6 lg:col-span-7">
                <div className="ds-hero-stagger-1 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]"
                    aria-hidden
                  />
                  <span>
                    {siteProfile.name} · {siteProfile.location}
                  </span>
                </div>

                <h1 className="ds-h1 ds-hero-stagger-2">
                  Infrastructures fiables.{" "}
                  <span className="text-[var(--color-primary)]">
                    Sécurité &amp; solutions web.
                  </span>
                </h1>

                <p className="ds-body ds-hero-stagger-3 max-w-xl">
                  Conception de réseaux, cybersécurité et développement
                  d&apos;applications web sur mesure pour les entreprises
                  exigeantes.
                </p>

                <div className="ds-hero-stagger-4 flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                  <ButtonLink href="/contact" variant="primary" size="lg">
                    Démarrer un projet
                    <ArrowRight className="h-4 w-4" />
                  </ButtonLink>
                  <ButtonLink href="/projets" variant="outline" size="lg">
                    Voir les réalisations
                  </ButtonLink>
                </div>
              </div>

              <div className="ds-hero-media mx-auto w-full max-w-[310px] sm:max-w-[350px] lg:col-span-5 lg:max-w-[380px]">
                <div className="relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] shadow-[var(--shadow-md)]">
                  <img
                    src={siteProfile.portraitImage}
                    alt={siteProfile.name}
                    width={640}
                    height={800}
                    fetchPriority="high"
                    className="aspect-[4/5] w-full object-cover object-top"
                  />
                  <div className="absolute inset-x-3 bottom-3 rounded-[var(--radius-md)] border border-white/70 bg-white/90 px-4 py-3 backdrop-blur-md">
                    <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                      {siteProfile.name}
                    </p>
                    <p className="ds-caption mt-0.5">
                      Systèmes · Cybersécurité · Ingénierie Web
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <TechMarquee />
          </div>
        </section>

        {/* 2. SERVICES ET EXPERTISES */}
        <section className="ds-section bg-[var(--color-bg-subtle)]/50">
          <div className="ds-container">
            <div className="mb-12">
              <SectionHeader
                eyebrow="Services"
                titleLead="Trois domaines"
                titleAccent="d'intervention."
                actionHref="/services"
                actionLabel="Tous les services"
              />
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {pillars.map((service, idx) => {
                const Icon = pillarIcons[service.icon];
                return (
                  <Reveal key={service.id} delayMs={idx * 70}>
                    <Link
                      href={`/services/${service.slug}`}
                      className="group block h-full"
                    >
                      <Card
                        variant="interactive"
                        className="flex h-full flex-col overflow-hidden p-0!"
                      >
                        <CoverImage
                          src={service.coverImage}
                          alt={service.title}
                          ratio="16/9"
                          className="border-b border-[var(--color-border)]"
                        />
                        <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                          <div>
                            <div className="flex items-center justify-between">
                              <Badge variant="accent">{service.tag}</Badge>
                              <Icon className="h-4 w-4 text-[var(--color-primary)] transition-transform duration-200 group-hover:scale-110" />
                            </div>
                            <h3 className="ds-h4 mt-4 transition-colors group-hover:text-[var(--color-primary)]">
                              {service.title}
                            </h3>
                            <p className="ds-body-sm mt-2 line-clamp-2">
                              {service.description}
                            </p>
                          </div>

                          <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)]">
                            Découvrir
                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </Card>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. À PROPOS DE MOI (UNE SEULE CARTE : PHOTO + CONTENU À L'INTÉRIEUR) */}
        <section className="ds-section border-t border-[var(--color-border)] bg-white">
          <div className="ds-container">
            <div className="mb-12">
              <SectionHeader
                eyebrow="À propos"
                titleLead="Votre partenaire"
                titleAccent="technique."
              />
            </div>

            <Reveal>
              <Card
                variant="interactive"
                className="grid overflow-hidden p-0! lg:grid-cols-12"
              >
              <div className="border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)] lg:col-span-5 lg:border-b-0 lg:border-r">
                <img
                  src={siteProfile.heroImage}
                  alt={siteProfile.name}
                  loading="lazy"
                  className="aspect-[4/3] h-full w-full object-cover object-center lg:aspect-auto"
                />
              </div>

              <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-7 lg:p-11">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="accent">
                      Fondateur · {siteProfile.brandName}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-text-muted)]">
                      <MapPin className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                      {siteProfile.location}
                    </span>
                  </div>

                  <h3 className="ds-h3 pt-1">{siteProfile.name}</h3>

                  <p className="ds-body">
                    À travers {siteProfile.brandName}, j&apos;accompagne les
                    entreprises et organisations dans la conception
                    d&apos;infrastructures réseaux fiables, la sécurisation des
                    systèmes critiques et le développement d&apos;applications
                    web sur mesure.
                  </p>

                  <p className="ds-body-sm">
                    Mon objectif est simple : vous offrir un environnement
                    informatique stable, protégé et parfaitement adapté à vos
                    opérations quotidiennes, avec un interlocuteur technique
                    unique.
                  </p>
                </div>

                <div className="mt-8 border-t border-[var(--color-border)] pt-6">
                  <ButtonLink href="/a-propos" variant="primary" size="md">
                    Découvrir mon parcours
                    <ArrowRight className="h-4 w-4" />
                  </ButtonLink>
                </div>
              </div>
            </Card>
            </Reveal>
          </div>
        </section>

        {/* 4. RÉALISATIONS SÉLECTIONNÉES */}
        {leadProject && (
          <section className="ds-section border-y border-[var(--color-border)] bg-[var(--color-bg-subtle)]/50">
            <div className="ds-container">
              <div className="mb-12">
                <SectionHeader
                  eyebrow="Réalisations"
                  titleLead="Études de cas"
                  titleAccent="& projets."
                  subtitle="Des architectures déployées en production avec un impact mesurable sur la disponibilité, la sécurité et la productivité."
                  actionHref="/projets"
                  actionLabel="Toutes les réalisations"
                />
              </div>

              <div className="space-y-6">
                <Link
                  href={`/projets/${leadProject.slug}`}
                  className="group grid overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white shadow-[var(--shadow-sm)] transition-all duration-200 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-md)] lg:grid-cols-12"
                >
                  <div className="lg:col-span-7">
                    <CoverImage
                      src={resolveProjectCover(
                        leadProject.slug,
                        leadProject.category,
                        leadProject.coverImage
                      )}
                      alt={leadProject.title}
                      ratio="16/10"
                      className="h-full border-b border-[var(--color-border)] lg:border-b-0 lg:border-r"
                    />
                  </div>
                  <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-5">
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <Badge variant="accent">{leadProject.category}</Badge>
                        <span className="ds-caption font-medium">
                          {leadProject.year}
                        </span>
                      </div>
                      <h3 className="ds-h3 mt-5 transition-colors group-hover:text-[var(--color-primary)]">
                        {leadProject.title}
                      </h3>
                      <p className="mt-1.5 text-xs font-medium text-[var(--color-text-muted)]">
                        {leadProject.client}
                      </p>
                      <p className="ds-body-sm mt-4">{leadProject.summary}</p>
                    </div>

                    <div className="mt-8 flex items-center justify-between gap-4 border-t border-[var(--color-border)] pt-5">
                      <div className="flex flex-wrap gap-1.5">
                        {leadProject.techStack.slice(0, 3).map((tech) => (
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

                {secondaryProjects.length > 0 && (
                  <div className="grid gap-6 md:grid-cols-2">
                    {secondaryProjects.map((project) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        surface="white"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 5. APPROCHE ET MÉTHODOLOGIE */}
        <section className="ds-section bg-white">
          <div className="ds-container">
            <div className="mb-12">
              <SectionHeader
                eyebrow="Approche"
                titleLead="Une méthode"
                titleAccent="claire et pragmatique."
              />
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {aboutContent.principles.map((p, idx) => (
                <Reveal key={p.title} delayMs={idx * 70}>
                  <Card variant="subtle" className="h-full p-7 sm:p-8">
                    <span className="text-xs font-semibold text-[var(--color-primary)]">
                      0{idx + 1}
                    </span>
                    <h3 className="ds-h4 mt-3">{p.title}</h3>
                    <p className="ds-body-sm mt-2">{p.text}</p>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 6. CONTACT DIRECT */}
        <section
          id="contact"
          className="ds-section border-t border-[var(--color-border)] bg-[var(--color-bg-subtle)]/50"
        >
          <div className="ds-container">
            <div className="mb-12">
              <SectionHeader
                eyebrow="Contact"
                titleLead="Parlons de votre"
                titleAccent="projet."
                subtitle="Décrivez votre besoin en infrastructure, cybersécurité ou développement web. Votre message est enregistré et transmis directement par e-mail."
                actionHref="/contact"
                actionLabel="Ouvrir la page contact"
              />
            </div>

            <Reveal>
              <ContactSection profile={liveProfile} />
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
