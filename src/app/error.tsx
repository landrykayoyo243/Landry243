"use client";

import { Button, ButtonLink, ErrorState } from "@/components/ui";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--color-bg)] px-5 py-20">
      <div className="ds-container max-w-lg">
        <ErrorState
          title="Une erreur inattendue est survenue"
          description="La page n'a pas pu être affichée correctement. Vous pouvez réessayer ou revenir à l'accueil."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button type="button" variant="primary" size="sm" onClick={reset}>
                Réessayer
              </Button>
              <ButtonLink href="/" variant="outline" size="sm">
                Accueil
              </ButtonLink>
            </div>
          }
        />
      </div>
    </div>
  );
}
