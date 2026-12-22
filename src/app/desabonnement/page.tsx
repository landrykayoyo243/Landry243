import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { UnsubscribeCard } from "@/components/UnsubscribeCard";

export default function DesabonnementPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-5 py-16">
        <Suspense
          fallback={
            <p className="text-sm text-[var(--color-text-secondary)]">
              Chargement...
            </p>
          }
        >
          <UnsubscribeCard />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
