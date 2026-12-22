import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHeader } from "@/components/PageHeader";
import { ContactSection } from "@/components/ContactSection";
import { getSiteProfile } from "@/lib/queries";

export const revalidate = 60;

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
          subtitle="Décrivez votre besoin en infrastructure, cybersécurité ou développement web. Votre message est enregistré et transmis directement."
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
