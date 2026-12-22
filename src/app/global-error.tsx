"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="fr">
      <body className="flex min-h-screen items-center justify-center bg-[#f5f7fe] px-5 font-sans text-[#0b1233]">
        <div className="w-full max-w-md rounded-[20px] border border-[#e3e8f6] bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#dc2626]">
            Erreur critique
          </p>
          <h1 className="mt-2 text-2xl font-semibold">
            L&apos;application a rencontré un problème
          </h1>
          <p className="mt-3 text-sm text-[#59627f]">
            Une erreur inattendue est survenue. Vous pouvez réessayer ou revenir
            à la page d&apos;accueil.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="rounded-full bg-[#1a4bff] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d34c4] cursor-pointer"
            >
              Réessayer
            </button>
            <a
              href="/"
              className="rounded-full border border-[#c8d2ed] bg-white px-5 py-2.5 text-sm font-medium text-[#0b1233] hover:bg-[#f5f7fe]"
            >
              Accueil
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
