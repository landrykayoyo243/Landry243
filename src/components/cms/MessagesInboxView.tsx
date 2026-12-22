"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Check,
  CheckCircle2,
  ExternalLink,
  Mail,
  MailOpen,
  MessageSquare,
  RefreshCw,
  Reply,
  Search,
  Send,
  Trash2,
  X,
} from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Spinner,
} from "@/components/ui";
import { ContentStatusBadge } from "./ContentStatusBadge";
import type { ContactReplyRow, MessageAdminRow } from "./types";

type StatusFilter = "all" | "new" | "read" | "replied" | "archived";

interface MessagesInboxViewProps {
  messages: MessageAdminRow[];
  selectedId: number | null;
  smtpConfigured: boolean;
  onSelectMessage: (id: number | null) => void;
  onStatusChange: (id: number, status: string) => Promise<void>;
  onReplySent: (messageId: number, replyCreatedAt: string) => void;
  onRequestDelete: (msg: MessageAdminRow) => void;
  onNotify: (type: "success" | "error", text: string) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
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

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "À l'instant";
  if (diffMin < 60) return `${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24 && date.getDate() === now.getDate()) {
    return new Intl.DateTimeFormat("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }
  const diffD = Math.floor(diffH / 24);
  if (diffD === 1) return "Hier";
  if (diffD < 7) {
    return new Intl.DateTimeFormat("fr-FR", { weekday: "short" }).format(date);
  }
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
  }).format(date);
}

function defaultReplySubject(originalSubject: string): string {
  const trimmed = originalSubject.trim();
  if (/^re:/i.test(trimmed)) return trimmed;
  return `Re: ${trimmed}`;
}

export function MessagesInboxView({
  messages,
  selectedId,
  smtpConfigured,
  onSelectMessage,
  onStatusChange,
  onReplySent,
  onRequestDelete,
  onNotify,
}: MessagesInboxViewProps) {
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [replies, setReplies] = useState<ContactReplyRow[]>([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [subject, setSubject] = useState("");
  const [showSubjectInput, setShowSubjectInput] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [sending, setSending] = useState(false);
  const [retryingReplyId, setRetryingReplyId] = useState<number | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [mobileShowThread, setMobileShowThread] = useState(false);

  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);

  const counts = useMemo(() => {
    const c = { all: messages.length, new: 0, read: 0, replied: 0, archived: 0 };
    for (const m of messages) {
      if (m.status === "new") c.new += 1;
      else if (m.status === "read") c.read += 1;
      else if (m.status === "replied") c.replied += 1;
      else if (m.status === "archived") c.archived += 1;
    }
    return c;
  }, [messages]);

  const filteredMessages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter !== "all" && m.status !== filter) return false;
      if (!q) return true;
      return (
        m.fullName.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q) ||
        (m.organization || "").toLowerCase().includes(q) ||
        m.serviceType.toLowerCase().includes(q)
      );
    });
  }, [messages, filter, query]);

  const activeMessage = useMemo(
    () => messages.find((m) => m.id === selectedId) ?? null,
    [messages, selectedId]
  );

  // Auto-select first visible message on desktop when nothing is selected
  useEffect(() => {
    if (selectedId !== null && messages.some((m) => m.id === selectedId)) {
      return;
    }
    if (filteredMessages.length > 0) {
      if (typeof window !== "undefined" && window.innerWidth >= 1024) {
        onSelectMessage(filteredMessages[0].id);
      } else {
        onSelectMessage(null);
      }
    } else if (selectedId !== null) {
      onSelectMessage(null);
    }
  }, [filteredMessages, messages, selectedId, onSelectMessage]);

  // Load replies when active message changes
  useEffect(() => {
    if (!activeMessage) {
      setReplies([]);
      setSubject("");
      setReplyBody("");
      setSendError(null);
      setShowSubjectInput(false);
      return;
    }

    setSubject(defaultReplySubject(activeMessage.subject));
    setReplyBody("");
    setSendError(null);
    setShowSubjectInput(false);

    let cancelled = false;
    setLoadingReplies(true);
    fetch(`/api/admin/messages/reply?messageId=${activeMessage.id}`)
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
  }, [activeMessage?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Smooth scroll to the newest message in the thread
  useEffect(() => {
    if (!loadingReplies && activeMessage) {
      threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [replies.length, loadingReplies, activeMessage?.id]);

  async function handleOpenConversation(msg: MessageAdminRow) {
    onSelectMessage(msg.id);
    setMobileShowThread(true);
    if (msg.status === "new") {
      try {
        await onStatusChange(msg.id, "read");
      } catch {
        // Non-blocking
      }
    }
  }

  async function handleQuickStatus(status: string) {
    if (!activeMessage || updatingStatus) return;
    setUpdatingStatus(true);
    try {
      await onStatusChange(activeMessage.id, status);
      const label =
        status === "read"
          ? "Message marqué comme lu."
          : status === "new"
            ? "Message marqué comme non lu."
            : status === "replied"
              ? "Message marqué comme répondu."
              : "Message archivé.";
      onNotify("success", label);
    } catch {
      onNotify("error", "Impossible de mettre à jour le statut.");
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleSend() {
    if (!activeMessage || sending) return;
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
          messageId: activeMessage.id,
          subject: subject.trim() || defaultReplySubject(activeMessage.subject),
          body: trimmed,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (data.reply) {
        setReplies((prev) => [...prev, data.reply]);
      }

      if (!res.ok || !data.ok) {
        const errMsg =
          data.error ||
          "L'envoi par e-mail a échoué. Vérifiez la configuration SMTP.";
        setSendError(errMsg);
        onNotify("error", errMsg);
        return;
      }

      setReplyBody("");
      onReplySent(
        activeMessage.id,
        data.reply?.createdAt || new Date().toISOString()
      );
      onNotify("success", `Réponse envoyée par e-mail à ${activeMessage.email}.`);
      composerRef.current?.focus();
    } catch {
      const errMsg = "Erreur réseau lors de l'envoi de la réponse.";
      setSendError(errMsg);
      onNotify("error", errMsg);
    } finally {
      setSending(false);
    }
  }

  async function handleRetryReply(replyId: number) {
    if (!activeMessage || retryingReplyId !== null) return;
    setRetryingReplyId(replyId);
    setSendError(null);
    try {
      const res = await fetch("/api/admin/messages/reply", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ replyId }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.reply) {
        setReplies((prev) =>
          prev.map((r) => (r.id === replyId ? data.reply : r))
        );
      }
      if (!res.ok || !data.ok) {
        const errMsg = data.error || "La nouvelle tentative d'envoi a échoué.";
        setSendError(errMsg);
        onNotify("error", errMsg);
        return;
      }
      onReplySent(
        activeMessage.id,
        data.reply?.createdAt || new Date().toISOString()
      );
      onNotify("success", "Réponse renvoyée avec succès par e-mail.");
    } catch {
      onNotify("error", "Erreur réseau lors de la nouvelle tentative.");
    } finally {
      setRetryingReplyId(null);
    }
  }

  const filterTabs: { id: StatusFilter; label: string; count: number }[] = [
    { id: "all", label: "Tous", count: counts.all },
    { id: "new", label: "Nouveaux", count: counts.new },
    { id: "read", label: "Lus", count: counts.read },
    { id: "replied", label: "Répondus", count: counts.replied },
    { id: "archived", label: "Archivés", count: counts.archived },
  ];

  const mailtoHref = activeMessage
    ? `mailto:${encodeURIComponent(activeMessage.email)}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(replyBody)}`
    : "#";

  if (messages.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="ds-h3">Messages &amp; Contacts</h2>
        <EmptyState
          icon={<Mail className="h-5 w-5" />}
          title="Aucun message"
          description="Les messages envoyés depuis le formulaire de contact apparaîtront ici dans votre espace de discussion."
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="ds-h3">Messages &amp; Contacts</h2>
          <p className="ds-body-sm mt-0.5">
            Consultez vos demandes et répondez directement dans le fil de
            discussion (envoi par e-mail).
          </p>
        </div>
        {!smtpConfigured && (
          <Badge variant="warning">SMTP non configuré</Badge>
        )}
      </div>

      <Card className="overflow-hidden border border-[var(--color-border)] bg-white p-0 shadow-[var(--shadow-sm)]">
        <div className="grid min-h-[600px] lg:h-[calc(100dvh-190px)] lg:max-h-[820px] lg:grid-cols-12">
          {/* LEFT PANE: Conversations list */}
          <aside
            className={`flex min-h-0 flex-col border-b border-[var(--color-border)] lg:col-span-4 lg:border-r lg:border-b-0 ${
              mobileShowThread ? "hidden lg:flex" : "flex"
            }`}
          >
            {/* Search & filters */}
            <div className="space-y-3 border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)]/40 p-3.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher un nom, objet, e-mail..."
                  className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white pr-8 pl-9 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/15 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] cursor-pointer"
                    aria-label="Effacer la recherche"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {filterTabs.map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-[var(--color-primary)] text-white"
                          : "bg-white text-[var(--color-text-secondary)] ring-1 ring-[var(--color-border)] hover:bg-[var(--color-bg-subtle)]"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`text-[10px] ${
                          active
                            ? "text-white/80"
                            : "text-[var(--color-text-muted)]"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Thread list */}
            <div className="flex-1 divide-y divide-[var(--color-border)] overflow-y-auto">
              {filteredMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                  <MessageSquare className="h-6 w-6 text-[var(--color-text-muted)]" />
                  <p className="mt-2 text-sm font-medium text-[var(--color-text-primary)]">
                    Aucun résultat
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    Essayez un autre filtre ou mot-clé.
                  </p>
                </div>
              ) : (
                filteredMessages.map((msg) => {
                  const isSelected = activeMessage?.id === msg.id;
                  const isUnread = msg.status === "new";
                  const replyCount = msg.replyCount ?? 0;
                  const displayTime = msg.lastReplyAt || msg.createdAt;
                  return (
                    <button
                      key={msg.id}
                      type="button"
                      onClick={() => handleOpenConversation(msg)}
                      className={`group flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[var(--color-primary-soft)]/70"
                          : isUnread
                            ? "bg-blue-50/35 hover:bg-[var(--color-bg-subtle)]"
                            : "hover:bg-[var(--color-bg-subtle)]/70"
                      }`}
                    >
                      <div
                        className={`relative mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                          isSelected
                            ? "bg-[var(--color-primary)] text-white"
                            : "bg-[var(--color-bg-subtle)] text-[var(--color-text-secondary)] ring-1 ring-[var(--color-border)]"
                        }`}
                      >
                        {getInitials(msg.fullName)}
                        {isUnread && (
                          <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[var(--color-primary)] ring-2 ring-white" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`truncate text-sm ${
                              isUnread
                                ? "font-semibold text-[var(--color-text-primary)]"
                                : "font-medium text-[var(--color-text-primary)]"
                            }`}
                          >
                            {msg.fullName}
                          </span>
                          <span className="shrink-0 text-[11px] text-[var(--color-text-muted)]">
                            {formatRelativeDate(displayTime)}
                          </span>
                        </div>

                        <p
                          className={`mt-0.5 truncate text-xs ${
                            isUnread
                              ? "font-medium text-[var(--color-text-primary)]"
                              : "text-[var(--color-text-secondary)]"
                          }`}
                        >
                          {msg.subject}
                        </p>

                        <p className="mt-0.5 line-clamp-1 text-xs text-[var(--color-text-muted)]">
                          {msg.message}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <ContentStatusBadge status={msg.status} />
                          {replyCount > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-bg-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--color-text-secondary)]">
                              <Reply className="h-2.5 w-2.5" />
                              {replyCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* RIGHT PANE: Conversation thread + Composer */}
          <section
            className={`flex min-h-0 flex-col bg-[var(--color-bg-subtle)]/25 lg:col-span-8 ${
              !mobileShowThread ? "hidden lg:flex" : "flex"
            }`}
          >
            {!activeMessage ? (
              <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                  <MessageSquare className="h-6 w-6" />
                </div>
                <h3 className="ds-h4 mt-4">Sélectionnez une conversation</h3>
                <p className="ds-body-sm mt-1 max-w-sm">
                  Choisissez un message dans la liste à gauche pour lire
                  l&apos;échange et répondre par e-mail.
                </p>
              </div>
            ) : (
              <>
                {/* Conversation Header */}
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--color-border)] bg-white px-4 py-3.5 sm:px-6">
                  <div className="flex min-w-0 items-start gap-3">
                    <button
                      type="button"
                      onClick={() => setMobileShowThread(false)}
                      className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] lg:hidden cursor-pointer"
                      aria-label="Retour à la liste"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-base font-semibold text-[var(--color-text-primary)]">
                          {activeMessage.subject}
                        </h3>
                        <ContentStatusBadge status={activeMessage.status} />
                      </div>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--color-text-secondary)]">
                        <span className="font-medium text-[var(--color-text-primary)]">
                          {activeMessage.fullName}
                        </span>
                        <a
                          href={`mailto:${activeMessage.email}`}
                          className="text-[var(--color-primary)] hover:underline"
                        >
                          {activeMessage.email}
                        </a>
                        {activeMessage.organization && (
                          <span>· {activeMessage.organization}</span>
                        )}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <Badge variant="neutral">
                          {activeMessage.serviceType}
                        </Badge>
                        <span className="text-[11px] text-[var(--color-text-muted)]">
                          Reçu le {formatDateTime(activeMessage.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Header Actions */}
                  <div className="flex shrink-0 items-center gap-1.5">
                    {activeMessage.status !== "replied" && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={updatingStatus}
                        onClick={() => handleQuickStatus("replied")}
                        title="Marquer comme répondu"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Répondu</span>
                      </Button>
                    )}

                    {activeMessage.status !== "new" ? (
                      <button
                        type="button"
                        disabled={updatingStatus}
                        onClick={() => handleQuickStatus("new")}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)] cursor-pointer"
                        title="Marquer comme non lu"
                        aria-label="Marquer comme non lu"
                      >
                        <Mail className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={updatingStatus}
                        onClick={() => handleQuickStatus("read")}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)] cursor-pointer"
                        title="Marquer comme lu"
                        aria-label="Marquer comme lu"
                      >
                        <MailOpen className="h-3.5 w-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={updatingStatus}
                      onClick={() =>
                        handleQuickStatus(
                          activeMessage.status === "archived"
                            ? "read"
                            : "archived"
                        )
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)] cursor-pointer"
                      title={
                        activeMessage.status === "archived"
                          ? "Désarchiver"
                          : "Archiver"
                      }
                      aria-label={
                        activeMessage.status === "archived"
                          ? "Désarchiver"
                          : "Archiver"
                      }
                    >
                      {activeMessage.status === "archived" ? (
                        <ArchiveRestore className="h-3.5 w-3.5" />
                      ) : (
                        <Archive className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onRequestDelete(activeMessage)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-error)]/40 hover:bg-[var(--color-error-soft)] hover:text-[var(--color-error)] cursor-pointer"
                      title="Supprimer la conversation"
                      aria-label="Supprimer la conversation"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Thread Messages */}
                <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
                  {/* Initial client message */}
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-[var(--color-text-secondary)] ring-1 ring-[var(--color-border)]">
                      {getInitials(activeMessage.fullName)}
                    </div>
                    <div className="max-w-[85%] space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--color-text-muted)]">
                        <span className="font-medium text-[var(--color-text-secondary)]">
                          {activeMessage.fullName}
                        </span>
                        <span>·</span>
                        <span>{formatDateTime(activeMessage.createdAt)}</span>
                      </div>
                      <div className="rounded-2xl rounded-tl-sm border border-[var(--color-border)] bg-white px-4 py-3 text-sm leading-relaxed text-[var(--color-text-primary)] whitespace-pre-wrap shadow-[var(--shadow-sm)]">
                        {activeMessage.message}
                      </div>
                    </div>
                  </div>

                  {/* Admin replies */}
                  {loadingReplies ? (
                    <div className="flex items-center justify-center gap-2 py-4 text-xs text-[var(--color-text-muted)]">
                      <Spinner className="h-4 w-4" />
                      Chargement de l&apos;historique...
                    </div>
                  ) : (
                    replies.map((reply) => (
                      <div
                        key={reply.id}
                        className="flex flex-col items-end space-y-1"
                      >
                        <div className="flex items-center gap-1.5 text-[11px] text-[var(--color-text-muted)]">
                          {reply.emailSent ? (
                            <span className="inline-flex items-center gap-1 text-[var(--color-success)]">
                              <CheckCircle2 className="h-3 w-3" />
                              Envoyé par e-mail
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[var(--color-error)]">
                              <AlertCircle className="h-3 w-3" />
                              Échec d&apos;envoi
                            </span>
                          )}
                          <span>·</span>
                          <span>Vous</span>
                          <span>·</span>
                          <span>{formatDateTime(reply.createdAt)}</span>
                        </div>
                        <div
                          className={`max-w-[85%] rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap shadow-[var(--shadow-sm)] ${
                            reply.emailSent
                              ? "bg-[var(--color-primary)] text-white"
                              : "border border-[var(--color-error)]/40 bg-[var(--color-error-soft)] text-[var(--color-text-primary)]"
                          }`}
                        >
                          {reply.body}
                          {!reply.emailSent && (
                            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-error)]/20 pt-2">
                              <span className="text-[11px] text-[var(--color-error)]">
                                {reply.error || "Erreur SMTP"}
                              </span>
                              <button
                                type="button"
                                disabled={retryingReplyId === reply.id}
                                onClick={() => handleRetryReply(reply.id)}
                                className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-medium text-[var(--color-error)] ring-1 ring-[var(--color-error)]/30 hover:bg-red-50 disabled:opacity-60 cursor-pointer"
                              >
                                <RefreshCw
                                  className={`h-3 w-3 ${
                                    retryingReplyId === reply.id
                                      ? "animate-spin"
                                      : ""
                                  }`}
                                />
                                Réessayer
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={threadEndRef} />
                </div>

                {/* Sticky Reply Composer */}
                <div className="border-t border-[var(--color-border)] bg-white px-4 py-3.5 sm:px-6">
                  {!smtpConfigured && (
                    <div className="mb-3">
                      <Alert variant="warning">
                        Le serveur SMTP n&apos;est pas configuré. Utilisez «
                        Ouvrir dans ma messagerie » en attendant.
                      </Alert>
                    </div>
                  )}

                  {sendError && (
                    <div className="mb-3">
                      <Alert variant="error">{sendError}</Alert>
                    </div>
                  )}

                  {showSubjectInput ? (
                    <div className="mb-2.5">
                      <Input
                        label="Objet de l'e-mail"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Re: ..."
                      />
                    </div>
                  ) : (
                    <div className="mb-2 flex items-center justify-between text-[11px] text-[var(--color-text-muted)]">
                      <span className="truncate">
                        Objet :{" "}
                        <strong className="font-medium text-[var(--color-text-secondary)]">
                          {subject}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowSubjectInput(true)}
                        className="shrink-0 font-medium text-[var(--color-primary)] hover:underline cursor-pointer"
                      >
                        Modifier l&apos;objet
                      </button>
                    </div>
                  )}

                  <textarea
                    ref={composerRef}
                    rows={3}
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder={`Répondre à ${activeMessage.fullName}... (Ctrl + Entrée pour envoyer)`}
                    className="w-full resize-none rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/30 px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-border-strong)] focus:border-[var(--color-primary)] focus:bg-white focus:ring-2 focus:ring-[var(--color-primary)]/15 focus:outline-none"
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                  />

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3 text-[11px] text-[var(--color-text-muted)]">
                      <a
                        href={mailtoHref}
                        className="inline-flex items-center gap-1 font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Ouvrir dans ma messagerie
                      </a>
                      <span className="hidden sm:inline">
                        Envoyé avec votre signature &amp; fil d&apos;e-mail
                      </span>
                    </div>

                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      loading={sending}
                      disabled={!replyBody.trim()}
                      onClick={handleSend}
                    >
                      <Send className="h-3.5 w-3.5" />
                      Envoyer
                    </Button>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      </Card>
    </div>
  );
}
