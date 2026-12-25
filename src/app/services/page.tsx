import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHeader } from "@/components/PageHeader";
import { ServiceCard } from "@/components/ServiceCard";
import { CTABanner } from "@/components/CTABanner";
import { Reveal } from "@/components/Reveal";
import { servicesList } from "@/data/site";
import { buildPageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "Services",
    description:
      "Systèmes & réseaux, cybersécurité, développement web et support informatique pour les entreprises et organisations.",
    path: "/services",
    image: "/images/services/systemes-reseaux.png",
  });
}

export default function ServicesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <Navbar />

      <main className="flex-1">
        <PageHeader
          eyebrow="Services"
          titleLead="Domaines"
          titleAccent="d'intervention."
          subtitle="Nous accompagnons les entreprises et organisations dans la mise en place, la sécurisation et la maintenance de leurs outils informatiques."
        />

        <section className="ds-section">
          <div className="ds-container">
            <div className="grid gap-6 md:grid-cols-2">
              {servicesList.map((service, idx) => (
                <Reveal key={service.id} delayMs={idx * 70}>
                  <ServiceCard service={service} />
                </Reveal>
              ))}
            </div>

            <Reveal className="mt-16">
              <CTABanner
                title="Besoin d'un accompagnement sur mesure ?"
                description="Expliquez-nous votre contexte technique pour recevoir une proposition claire et adaptée à vos objectifs."
                primaryLabel="Demander un devis"
              />
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
