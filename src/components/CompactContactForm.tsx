"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Alert, Button, Input, Textarea } from "@/components/ui";

export function CompactContactForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (fullName.trim().length < 2) {
      setStatus("error");
      setErrorMsg("Veuillez entrer votre nom.");
      return;
    }
    if (subject.trim().length < 3) {
      setStatus("error");
      setErrorMsg("Veuillez préciser l'objet (3 caractères minimum).");
      return;
    }
    if (message.trim().length < 10) {
      setStatus("error");
      setErrorMsg("Votre message est trop court (10 caractères minimum).");
      return;
    }

    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          serviceType: "Contact direct",
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Impossible d'envoyer le message.");
        return;
      }
      setStatus("success");
      setFullName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus("error");
      setErrorMsg("Erreur réseau. Veuillez réessayer.");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-8 text-center shadow-[var(--shadow-sm)] sm:p-10">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-success-soft)] text-[var(--color-success)]">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-[var(--color-text-primary)]">
          Message envoyé
        </h3>
        <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">
          Merci ! Je vous répondrai par e-mail très rapidement.
        </p>
        <div className="mt-6">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setStatus("idle")}
          >
            Envoyer un autre message
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-sm)] sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Nom"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Votre nom"
        />
        <Input
          label="E-mail"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="vous@exemple.com"
        />
      </div>

      <Input
        label="Objet"
        required
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        placeholder="Sujet de votre message"
      />

      <Textarea
        label="Message"
        required
        rows={5}
        maxLength={4000}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Écrivez votre message..."
      />

      {status === "error" && errorMsg && (
        <Alert variant="error">{errorMsg}</Alert>
      )}

      <div className="flex justify-end pt-1">
        <Button
          type="submit"
          size="md"
          loading={status === "loading"}
          className="w-full sm:w-auto"
        >
          {status === "loading" ? "Envoi..." : "Envoyer"}
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
