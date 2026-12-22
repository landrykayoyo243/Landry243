"use client";

import { useState, type FormEvent } from "react";
import { Mail, Send } from "lucide-react";
import { z } from "zod";
import { Alert, Button, Card } from "@/components/ui";

const schema = z.object({
  email: z.string().trim().email("Veuillez saisir une adresse e-mail valide.").max(180),
  name: z.string().trim().max(100).optional(),
});

export function NewsletterBar() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === "loading") return;

    const parsed = schema.safeParse({
      email,
      name: name.trim() ? name.trim() : undefined,
    });
    if (!parsed.success) {
      setStatus("error");
      setMessage(parsed.error.issues[0]?.message || "Adresse e-mail invalide.");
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
        throw new Error(data.error || "Impossible de valider l'inscription.");
      }
      setStatus("done");
      setMessage(data.message || "Inscription confirmée ! Merci de votre confiance.");
      setEmail("");
      setName("");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Erreur réseau. Réessayez.");
    }
  }

  return (
    <section
      id="newsletter"
      className="scroll-mt-24 border-t border-[var(--color-border)] bg-[var(--color-bg-subtle)]/60 py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-4xl px-5 sm:px-6 lg:px-8">
        <Card className="p-7 sm:p-11">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <Mail className="h-5 w-5" />
            </div>
            <p className="ds-eyebrow">Newsletter</p>
            <h2 className="ds-h2 mt-2">
              Recevez nos prochaines publications.
            </h2>
            <p className="ds-body mt-3">
              Inscrivez-vous pour être informé de la publication de nouveaux
              articles, guides et retours d&apos;expérience en systèmes,
              cybersécurité et ingénierie web.
            </p>
          </div>

          {status === "done" && message ? (
            <div className="mx-auto mt-8 max-w-lg">
              <Alert variant="success">{message}</Alert>
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setStatus("idle");
                    setMessage(null);
                  }}
                  className="text-xs font-medium text-[var(--color-text-secondary)] underline-offset-4 hover:text-[var(--color-primary)] hover:underline cursor-pointer"
                >
                  Inscrire une autre adresse
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="mx-auto mt-8 max-w-2xl space-y-3"
            >
              <div className="grid gap-3 sm:grid-cols-[0.8fr_1.2fr_auto]">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Prénom (optionnel)"
                  aria-label="Votre prénom"
                  className="h-11 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-4 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-colors focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/15"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="votre.email@exemple.com"
                  aria-label="Votre adresse e-mail"
                  className="h-11 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-4 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-colors focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/15"
                />
                <Button
                  type="submit"
                  size="md"
                  loading={status === "loading"}
                  className="h-11! px-6!"
                >
                  {status === "loading" ? "Envoi..." : "S'abonner"}
                  <Send className="h-3.5 w-3.5" />
                </Button>
              </div>

              {status === "error" && message && (
                <Alert variant="error" className="text-left">
                  {message}
                </Alert>
              )}

              <p className="ds-caption pt-1 text-center">
                Pas de spam — uniquement les nouveaux articles publiés.
                Désinscription possible à tout moment.
              </p>
            </form>
          )}
        </Card>
      </div>
    </section>
  );
}
