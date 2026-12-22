import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ButtonLink, Card } from "@/components/ui";

export default function AccesRefusePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <Navbar />

      <main className="flex flex-1 items-center justify-center py-20">
        <div className="ds-container max-w-lg">
          <Card className="p-8 text-center sm:p-10">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-error-soft)] text-[var(--color-error)]">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <p className="ds-eyebrow mt-5">Erreur 403 · Accès refusé</p>
            <h1 className="ds-h2 mt-2">Espace restreint</h1>
            <p className="ds-body-sm mt-3">
              Vous n&apos;avez pas les autorisations nécessaires pour accéder à
              cette page. Veuillez revenir à l&apos;accueil ou contacter
              l&apos;administrateur.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/" variant="primary" size="md">
                <ArrowLeft className="h-4 w-4" />
                Retour à l&apos;accueil
              </ButtonLink>
              <ButtonLink href="/contact" variant="outline" size="md">
                Prendre contact
              </ButtonLink>
            </div>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
