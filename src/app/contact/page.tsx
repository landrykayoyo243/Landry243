import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHeader } from "@/components/PageHeader";
import { ContactSection } from "@/components/ContactSection";
import { getSiteProfile } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 60;

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "Contact",
    description:
      "Un besoin en réseaux, cybersécurité, développement web ou maintenance ? Écrivez-nous directement.",
    path: "/contact",
  });
}

export default async function ContactPage() {
  const siteProfile = await getSiteProfile();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <Navbar />

      <main className="flex-1">
        <PageHeader
          eyebrow="Contact"
          titleLead="Parlons de votre"
          titleAccent="projet."
          subtitle="Un besoin en réseaux, cybersécurité, développement web ou maintenance ? Écrivez-nous directement."
        />

        <section className="ds-section">
          <div className="ds-container">
            <ContactSection profile={siteProfile} />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
