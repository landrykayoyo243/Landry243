"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Alert, Button, Card, Input, Select, Textarea } from "@/components/ui";
import { servicesList } from "@/data/site";

export function ContactForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [serviceType, setServiceType] = useState(servicesList[0].title);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (message.trim().length < 10) {
      setStatus("error");
      setFeedback("Merci de détailler votre message (au moins 10 caractères).");
      return;
    }

    setStatus("loading");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          organization: organization.trim(),
          serviceType,
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setStatus("error");
        setFeedback(data.error || "Une erreur est survenue lors de l'envoi.");
        return;
      }
      setStatus("success");
      setFeedback(
        data.emailSent
          ? "Votre message a bien été envoyé et enregistré. Nous vous répondrons dans les plus brefs délais."
          : "Votre message a bien été enregistré. Nous vous répondrons très rapidement."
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

  if (status === "success") {
    return (
      <Card className="p-8 text-center sm:p-12">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-success-soft)] text-[var(--color-success)]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="ds-h3 mt-5">Message envoyé</h3>
        <p className="ds-body mx-auto mt-2.5 max-w-md">{feedback}</p>
        <div className="mt-7">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => {
              setStatus("idle");
              setFeedback("");
            }}
          >
            Envoyer un autre message
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-7 sm:p-9">
      <div className="mb-6 border-b border-[var(--color-border)] pb-5">
        <h2 className="ds-h3">Envoyer un message</h2>
        <p className="ds-body-sm mt-1">
          Remplissez ce formulaire pour décrire votre besoin. Réponse sous 24h
          ouvrées.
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
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Décrivez votre contexte, vos objectifs et vos contraintes éventuelles..."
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
