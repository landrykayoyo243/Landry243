import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <Navbar />

      <main className="flex flex-1 items-center justify-center py-24">
        <div className="ds-container flex max-w-lg flex-col items-center text-center">
          <p className="ds-eyebrow">Erreur 404</p>
          <h1 className="ds-h1 mt-3">Page introuvable.</h1>
          <p className="ds-body mt-4">
            La page que vous recherchez n&apos;existe pas ou a été déplacée.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/" variant="primary" size="lg">
              <ArrowLeft className="h-4 w-4" />
              Retour à l&apos;accueil
            </ButtonLink>
            <ButtonLink href="/contact" variant="outline" size="lg">
              Prendre contact
            </ButtonLink>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
