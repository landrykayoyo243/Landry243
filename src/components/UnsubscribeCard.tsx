"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, MailX } from "lucide-react";
import { Alert, Button, ButtonLink, Card, Input } from "@/components/ui";

export function UnsubscribeCard() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    (async () => {
      setStatus("loading");
      try {
        const res = await fetch("/api/newsletter/unsubscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          email?: string;
          message?: string;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Lien de désabonnement invalide.");
        }
        setStatus("done");
        setMessage(data.message || "Vous êtes désabonné.");
      } catch (err) {
        if (cancelled) return;
        setStatus("error");
        setMessage(
          err instanceof Error ? err.message : "Impossible de finaliser le désabonnement."
        );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || status === "loading") return;
    setStatus("loading");
    setMessage(null);
    try {
      const res = await fetch("/api/newsletter/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Adresse introuvable.");
      }
      setStatus("done");
      setMessage(data.message || "Désabonnement confirmé.");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Erreur réseau.");
    }
  }

  return (
    <Card className="mx-auto max-w-lg p-7 text-center sm:p-10">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
        {status === "done" ? (
          <CheckCircle2 className="h-6 w-6" />
        ) : (
          <MailX className="h-6 w-6" />
        )}
      </div>

      <h1 className="ds-h2">Désabonnement Newsletter</h1>
      <p className="ds-body mt-2">
        Gérez votre préférence de réception pour la newsletter Landry Net.
      </p>

      {status === "loading" && (
        <p className="mt-6 text-sm text-[var(--color-text-secondary)]">
          Traitement de votre demande en cours...
        </p>
      )}

      {status === "done" && message && (
        <div className="mt-6 space-y-5">
          <Alert variant="success">{message}</Alert>
          <ButtonLink href="/" variant="outline" size="md">
            Retour à l&apos;accueil
          </ButtonLink>
        </div>
      )}

      {status !== "done" && !token && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-3 text-left">
          <Input
            label="Votre adresse e-mail"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="votre.email@exemple.com"
          />
          {status === "error" && message && (
            <Alert variant="error">{message}</Alert>
          )}
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={status === "loading"}
          >
            Confirmer le désabonnement
          </Button>
        </form>
      )}

      {status === "error" && token && message && (
        <div className="mt-6 space-y-4">
          <Alert variant="error">{message}</Alert>
          <ButtonLink href="/" variant="outline" size="md">
            Retour à l&apos;accueil
          </ButtonLink>
        </div>
      )}
    </Card>
  );
}
