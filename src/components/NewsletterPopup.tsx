"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckCircle2, Mail, X } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui";

const DISMISSED_KEY = "landrynet_newsletter_dismissed_at";
const SUBSCRIBED_KEY = "landrynet_newsletter_subscribed";
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const schema = z.object({
  name: z.string().trim().max(100).optional(),
  email: z
    .string()
    .trim()
    .email("Veuillez saisir une adresse e-mail valide.")
    .max(180),
});

const EXCLUDED_PREFIXES = [
  "/admin",
  "/acces-refuse",
  "/connexion-requise",
  "/confidentialite",
];

export function NewsletterPopup() {
  const pathname = usePathname() || "/";
  const isExcluded = EXCLUDED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isExcluded || typeof window === "undefined") return;

    try {
      if (localStorage.getItem(SUBSCRIBED_KEY) === "true") return;
      const dismissedRaw = localStorage.getItem(DISMISSED_KEY);
      if (dismissedRaw) {
        const elapsed = Date.now() - Number(dismissedRaw);
        if (!Number.isNaN(elapsed) && elapsed < DISMISS_TTL_MS) return;
      }
    } catch {
      // Ignore storage errors
    }

    let triggered = false;
    const show = () => {
      if (triggered) return;
      triggered = true;
      setMounted(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
    };

    const timer = window.setTimeout(show, 4000);
    const onScroll = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable > 0 && window.scrollY / scrollable >= 0.25) {
        show();
        window.removeEventListener("scroll", onScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [isExcluded]);

  if (isExcluded || !mounted) return null;

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISSED_KEY, String(Date.now()));
    } catch {
      // Ignore
    }
    window.setTimeout(() => setMounted(false), 320);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;

    const parsed = schema.safeParse({
      name: name.trim() ? name.trim() : undefined,
      email,
    });
    if (!parsed.success) {
      setStatus("error");
      setMessage(
        parsed.error.issues[0]?.message || "Adresse e-mail invalide."
      );
      return;
    }

    try {
      setStatus("loading");
      setMessage(null);
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(
          data.error || "Impossible de valider l'inscription."
        );
      }

      setStatus("done");
      setMessage(
        data.message || "Inscription confirmée ! Merci de votre confiance."
      );
      try {
        localStorage.setItem(SUBSCRIBED_KEY, "true");
      } catch {
        // Ignore
      }
      window.setTimeout(() => {
        setVisible(false);
        window.setTimeout(() => setMounted(false), 320);
      }, 2800);
    } catch (err) {
      setStatus("error");
      setMessage(
        err instanceof Error ? err.message : "Erreur réseau. Réessayez."
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Inscription à la newsletter Landry Net"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:block sm:px-0"
    >
      <div
        className={`pointer-events-auto relative w-full max-w-[420px] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] border-t-4 border-t-[var(--color-primary)] bg-white p-6 shadow-[var(--shadow-lg)] transition-all duration-300 ease-out sm:p-7 ${
          visible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
        }`}
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label="Fermer"
          className="absolute right-3.5 top-3.5 inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <Mail className="h-4 w-4" />
          </div>
          <h2 className="mx-auto max-w-[20ch] font-serif text-xl font-normal leading-snug tracking-tight text-[var(--color-text-primary)] sm:text-2xl">
            1 newsletter Systèmes, Réseaux &amp; Web.
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-secondary)] sm:text-[13px]">
            Recevez mes analyses terrain, bonnes pratiques de sécurité et
            nouveaux articles directement par e-mail.
          </p>
        </div>

        {status === "done" ? (
          <div className="mt-5 flex items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-success)]/25 bg-[var(--color-success-soft)] p-3.5 text-xs font-semibold text-[var(--color-success)]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{message}</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-2.5">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Prénom (optionnel)"
              aria-label="Votre prénom"
              className="h-10.5 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/60 px-3.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-colors focus:border-[var(--color-primary)] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/15"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre.email@exemple.com"
              aria-label="Votre adresse e-mail"
              className="h-10.5 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/60 px-3.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-colors focus:border-[var(--color-primary)] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/15"
            />

            {status === "error" && message && (
              <p
                role="alert"
                className="text-center text-xs font-medium text-[var(--color-error)]"
              >
                {message}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={status === "loading"}
              className="mt-1 w-full"
            >
              {status === "loading" ? "Inscription..." : "Je m'abonne"}
            </Button>

            <p className="pt-1 text-center text-[11px] text-[var(--color-text-muted)]">
              Sans spam.{" "}
              <Link
                href="/blog#newsletter"
                onClick={dismiss}
                className="underline underline-offset-2 hover:text-[var(--color-primary)]"
              >
                En savoir plus
              </Link>
              .
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
