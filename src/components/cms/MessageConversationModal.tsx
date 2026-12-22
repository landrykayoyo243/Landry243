"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Send,
  User,
} from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Input,
  Modal,
  Spinner,
  Textarea,
} from "@/components/ui";
import type { ContactReplyRow, MessageAdminRow } from "./types";

interface MessageConversationModalProps {
  message: MessageAdminRow | null;
  smtpConfigured: boolean;
  onClose: () => void;
  onReplied: (messageId: number) => void;
  onNotify: (type: "success" | "error", msg: string) => void;
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function defaultReplySubject(originalSubject: string): string {
  const trimmed = originalSubject.trim();
  if (/^re:/i.test(trimmed)) return trimmed;
  return `Re: ${trimmed}`;
}

export function MessageConversationModal({
  message,
  smtpConfigured,
  onClose,
  onReplied,
  onNotify,
}: MessageConversationModalProps) {
  const [replies, setReplies] = useState<ContactReplyRow[]>([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [subject, setSubject] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    if (!message) {
      setReplies([]);
      setSubject("");
      setReplyBody("");
      setSendError(null);
      return;
    }

    setSubject(defaultReplySubject(message.subject));
    setReplyBody("");
    setSendError(null);

    let cancelled = false;
    setLoadingReplies(true);
    fetch(`/api/admin/messages/reply?messageId=${message.id}`)
      .then((res) => (res.ok ? res.json() : { replies: [] }))
      .then((data) => {
        if (!cancelled) {
          setReplies(Array.isArray(data.replies) ? data.replies : []);
        }
      })
      .catch(() => {
        if (!cancelled) setReplies([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingReplies(false);
      });

    return () => {
      cancelled = true;
    };
  }, [message]);

  if (!message) return null;

  const mailtoHref = `mailto:${encodeURIComponent(
    message.email
  )}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    replyBody
  )}`;

  async function handleSend() {
    if (!message) return;
    const trimmed = replyBody.trim();
    if (!trimmed) {
      setSendError("Veuillez saisir votre réponse avant d'envoyer.");
      return;
    }

    setSending(true);
    setSendError(null);
    try {
      const res = await fetch("/api/admin/messages/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messageId: message.id,
          subject: subject.trim(),
          body: trimmed,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (data.reply) {
        setReplies((prev) => [...prev, data.reply]);
      }

      if (!res.ok || !data.ok) {
        const errMsg =
          data.error || "L'envoi par email a échoué. Vérifiez la configuration SMTP.";
        setSendError(errMsg);
        onNotify("error", errMsg);
        return;
      }

      setReplyBody("");
      onReplied(message.id);
      onNotify("success", `Réponse envoyée à ${message.email}.`);
    } catch {
      const errMsg = "Erreur réseau lors de l'envoi de la réponse.";
      setSendError(errMsg);
      onNotify("error", errMsg);
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal
      open={Boolean(message)}
      onClose={onClose}
      size="lg"
      title={message.subject}
      description={`${message.fullName} (${message.email})${
        message.organization ? ` · ${message.organization}` : ""
      }`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="neutral">{message.serviceType}</Badge>
          <span className="text-[11px] text-[var(--color-text-muted)]">
            Reçu le {formatDateTime(message.createdAt)}
          </span>
        </div>

        {/* Fil de conversation */}
        <div className="max-h-[300px] space-y-3 overflow-y-auto rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/40 p-4">
          {/* Message initial */}
          <div className="flex flex-col items-start">
            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-[var(--color-text-muted)]">
              <User className="h-3 w-3" />
              <span>{message.fullName}</span>
              <span>·</span>
              <span>{formatDateTime(message.createdAt)}</span>
            </div>
            <div className="max-w-[90%] rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-4 py-3 text-sm leading-relaxed text-[var(--color-text-primary)] whitespace-pre-wrap shadow-[var(--shadow-sm)]">
              {message.message}
            </div>
          </div>

          {loadingReplies ? (
            <div className="flex items-center justify-center gap-2 py-3 text-xs text-[var(--color-text-muted)]">
              <Spinner className="h-4 w-4" />
              Chargement de l&apos;historique...
            </div>
          ) : (
            replies.map((reply) => (
              <div key={reply.id} className="flex flex-col items-end">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-[var(--color-text-muted)]">
                  {reply.emailSent ? (
                    <CheckCircle2 className="h-3 w-3 text-[var(--color-success)]" />
                  ) : (
                    <AlertCircle className="h-3 w-3 text-[var(--color-error)]" />
                  )}
                  <span>Vous (Landry Net)</span>
                  <span>·</span>
                  <span>{formatDateTime(reply.createdAt)}</span>
                </div>
                <div
                  className={`max-w-[90%] rounded-[var(--radius-md)] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    reply.emailSent
                      ? "bg-[var(--color-primary)] text-white"
                      : "border border-[var(--color-error)]/40 bg-[var(--color-error-soft)] text-[var(--color-text-primary)]"
                  }`}
                >
                  {reply.body}
                  {!reply.emailSent && reply.error && (
                    <p className="mt-2 border-t border-[var(--color-error)]/20 pt-1.5 text-[11px] text-[var(--color-error)]">
                      Échec d&apos;envoi : {reply.error}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {!smtpConfigured && (
          <Alert variant="warning">
            Le serveur SMTP n&apos;est pas encore configuré. Vous pouvez tout de
            même utiliser le lien « Ouvrir dans ma messagerie » ci-dessous.
          </Alert>
        )}

        {sendError && <Alert variant="error">{sendError}</Alert>}

        {/* Formulaire de réponse */}
        <div className="space-y-3 border-t border-[var(--color-border)] pt-4">
          <Input
            label="Objet de la réponse"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Re: ..."
          />
          <Textarea
            label={`Votre réponse à ${message.fullName}`}
            rows={4}
            value={replyBody}
            onChange={(e) => setReplyBody(e.target.value)}
            placeholder="Écrivez votre message ici... (Ctrl + Entrée pour envoyer)"
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                handleSend();
              }
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <a
              href={mailtoHref}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Ouvrir dans ma messagerie
            </a>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                disabled={sending}
              >
                Fermer
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                loading={sending}
                onClick={handleSend}
                disabled={!replyBody.trim()}
              >
                <Send className="h-3.5 w-3.5" />
                Envoyer la réponse
              </Button>
            </div>
          </div>
          <p className="text-[11px] text-[var(--color-text-muted)]">
            La réponse est envoyée par e-mail avec votre signature et la
            citation du message initial. Si le client répond ensuite, son
            message arrivera dans votre boîte mail habituelle.
          </p>
        </div>
      </div>
    </Modal>
  );
}
