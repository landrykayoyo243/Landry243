"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Mail, Send } from "lucide-react";
import { Alert, Button, Card, Input, Select, Textarea } from "@/components/ui";
import { servicesList } from "@/data/site";

interface SubmittedSummary {
  id?: number;
  fullName: string;
  email: string;
  subject: string;
  serviceType: string;
}

export function ContactForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [serviceType, setServiceType] = useState(servicesList[0].title);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [summary, setSummary] = useState<SubmittedSummary | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const param = new URLSearchParams(window.location.search)
      .get("service")
      ?.trim()
      .toLowerCase();
    if (!param) return;
    const match = servicesList.find(
      (s) =>
        s.id.toLowerCase() === param ||
        s.slug.toLowerCase() === param ||
        s.title.toLowerCase().includes(param)
    );
    if (match) {
      setServiceType(match.title);
    }
  }, []);

  async function submitForm() {
    if (fullName.trim().length < 2) {
      setStatus("error");
      setFeedback("Veuillez renseigner votre nom complet (au moins 2 caractères).");
      return;
    }
    if (subject.trim().length < 3) {
      setStatus("error");
      setFeedback("Veuillez indiquer un objet clair (au moins 3 caractères).");
      return;
    }
    if (message.trim().length < 10) {
      setStatus("error");
      setFeedback("Merci de détailler votre message (au moins 10 caractères).");
      return;
    }

    setStatus("loading");
    setFeedback("");

    try {
      const payload = {
        fullName: fullName.trim(),
        email: email.trim(),
        organization: organization.trim(),
        serviceType,
        subject: subject.trim(),
        message: message.trim(),
      };
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setStatus("error");
        setFeedback(data.error || "Une erreur est survenue lors de l'envoi.");
        return;
      }
      setStatus("success");
      setSummary({
        id: typeof data.id === "number" ? data.id : undefined,
        fullName: payload.fullName,
        email: payload.email,
        subject: payload.subject,
        serviceType: payload.serviceType,
      });
      setFeedback(
        data.emailSent
          ? "Votre message a bien été envoyé et enregistré. Notre réponse vous parviendra directement par e-mail."
          : "Votre message a bien été enregistré dans notre espace de suivi. Nous vous répondrons très rapidement par e-mail."
      );
      setFullName("");
      setEmail("");
      setOrganization("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedback("Impossible d'envoyer le message. Vérifiez votre connexion et réessayez.");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitForm();
  }

  if (status === "success") {
    return (
      <Card className="p-8 text-center sm:p-11">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-success-soft)] text-[var(--color-success)]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="ds-h3 mt-5">Message bien reçu</h3>
        <p className="ds-body mx-auto mt-2.5 max-w-md">{feedback}</p>

        {summary && (
          <div className="mx-auto mt-6 max-w-md rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/50 p-4 text-left text-xs">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] pb-2.5">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-text-primary)]">
                <Mail className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                Récapitulatif de votre demande
              </span>
              {summary.id && (
                <span className="font-mono text-[11px] text-[var(--color-text-muted)]">
                  #{summary.id}
                </span>
              )}
            </div>
            <dl className="mt-2.5 space-y-1.5 text-[var(--color-text-secondary)]">
              <div className="flex justify-between gap-3">
                <dt className="text-[var(--color-text-muted)]">Objet</dt>
                <dd className="truncate font-medium text-[var(--color-text-primary)]">
                  {summary.subject}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[var(--color-text-muted)]">Domaine</dt>
                <dd className="truncate font-medium text-[var(--color-text-primary)]">
                  {summary.serviceType}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[var(--color-text-muted)]">E-mail de suivi</dt>
                <dd className="truncate font-medium text-[var(--color-text-primary)]">
                  {summary.email}
                </dd>
              </div>
            </dl>
          </div>
        )}

        <div className="mt-7">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => {
              setStatus("idle");
              setFeedback("");
              setSummary(null);
            }}
          >
            Envoyer un autre message
          </Button>
        </div>
      </Card>
    );
  }

  const trimmedLength = message.trim().length;

  return (
    <Card className="p-7 sm:p-9">
      <div className="mb-6 border-b border-[var(--color-border)] pb-5">
        <h2 className="ds-h3">Envoyer un message</h2>
        <p className="ds-body-sm mt-1">
          Remplissez ce formulaire pour décrire votre besoin. Réponse sous 24h
          ouvrées directement par e-mail.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nom complet"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ex: Jean-Marc Kabongo"
          />
          <Input
            label="Adresse e-mail"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nom@entreprise.com"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Organisation"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="Entreprise ou institution"
          />
          <Select
            label="Domaine d'intervention"
            required
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
          >
            {servicesList.map((s) => (
              <option key={s.id} value={s.title}>
                {s.title}
              </option>
            ))}
            <option value="Autre demande">Autre demande</option>
          </Select>
        </div>

        <Input
          label="Objet de la demande"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Ex: Audit réseau, création d'application web..."
        />

        <Textarea
          label="Détails du projet"
          required
          rows={5}
          maxLength={4000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Décrivez votre contexte, vos objectifs et vos contraintes éventuelles... (Ctrl + Entrée pour envoyer)"
          hint={`${trimmedLength}/4000 caractères${
            trimmedLength > 0 && trimmedLength < 10
              ? " · Minimum 10 caractères"
              : ""
          }`}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
              e.preventDefault();
              void submitForm();
            }
          }}
        />

        {status === "error" && feedback && (
          <Alert variant="error">{feedback}</Alert>
        )}

        <div className="pt-1">
          <Button
            type="submit"
            size="lg"
            loading={status === "loading"}
            className="w-full"
          >
            {status === "loading" ? "Envoi en cours..." : "Envoyer le message"}
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </Card>
  );
}
