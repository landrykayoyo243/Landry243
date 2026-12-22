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
  EmptyState,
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
  if (diffMin < 60) return `${diffMin}m`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24 && date.getDate() === now.getDate()) {
    return new Intl.DateTimeFormat("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }
  const diffD = Math.floor(diffH / 24);
  if (diffD === 1) return "Hier";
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
  const [editingSubject, setEditingSubject] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [sending, setSending] = useState(false);
  const [retryingReplyId, setRetryingReplyId] = useState<number | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [showThreadOnCompact, setShowThreadOnCompact] = useState(false);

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

  // When a message is selected externally (e.g. from Dashboard overview), open its thread on compact screens
  useEffect(() => {
    if (selectedId !== null && messages.some((m) => m.id === selectedId)) {
      setShowThreadOnCompact(true);
    }
  }, [selectedId, messages]);

  // Auto-select first visible message on wide screens (xl+) when none is selected
  useEffect(() => {
    if (selectedId !== null && messages.some((m) => m.id === selectedId)) {
      return;
    }
    if (
      typeof window !== "undefined" &&
      window.innerWidth >= 1280 &&
      filteredMessages.length > 0
    ) {
      onSelectMessage(filteredMessages[0].id);
    } else if (selectedId !== null) {
      onSelectMessage(null);
      setShowThreadOnCompact(false);
    }
  }, [filteredMessages, messages, selectedId, onSelectMessage]);

  // Fetch replies for the active message
  useEffect(() => {
    if (!activeMessage) {
      setReplies([]);
      setSubject("");
      setReplyBody("");
      setSendError(null);
      setEditingSubject(false);
      return;
    }

    setSubject(defaultReplySubject(activeMessage.subject));
    setReplyBody("");
    setSendError(null);
    setEditingSubject(false);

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

  // Auto-scroll to latest message in thread
  useEffect(() => {
    if (!loadingReplies && activeMessage) {
      threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [replies.length, loadingReplies, activeMessage?.id]);

  async function handleOpenConversation(msg: MessageAdminRow) {
    onSelectMessage(msg.id);
    setShowThreadOnCompact(true);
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
          ? "Marqué comme lu."
          : status === "new"
            ? "Marqué comme non lu."
            : status === "replied"
              ? "Marqué comme répondu."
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
      setSendError("Écrivez une réponse avant d'envoyer.");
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
      onNotify("success", `Réponse envoyée à ${activeMessage.email}.`);
      composerRef.current?.focus();
    } catch {
      const errMsg = "Erreur réseau lors de l'envoi.";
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
        const errMsg = data.error || "La nouvelle tentative a échoué.";
        setSendError(errMsg);
        onNotify("error", errMsg);
        return;
      }
      onReplySent(
        activeMessage.id,
        data.reply?.createdAt || new Date().toISOString()
      );
      onNotify("success", "Réponse renvoyée par e-mail.");
    } catch {
      onNotify("error", "Erreur réseau lors du renvoi.");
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
      <EmptyState
        icon={<Mail className="h-5 w-5" />}
        title="Aucun message"
        description="Les messages envoyés depuis le site apparaîtront ici."
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Clean top bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-semibold tracking-tight text-[var(--color-text-primary)]">
            Messages
          </h2>
          {counts.new > 0 && (
            <Badge variant="accent">
              {counts.new} {counts.new > 1 ? "nouveaux" : "nouveau"}
            </Badge>
          )}
        </div>
        {!smtpConfigured && (
          <Badge variant="warning">SMTP non configuré</Badge>
        )}
      </div>

      {/* Main Inbox Container */}
      <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white shadow-[var(--shadow-sm)]">
        <div className="grid xl:h-[calc(100dvh-180px)] xl:min-h-[580px] xl:max-h-[820px] xl:grid-cols-[360px_minmax(0,1fr)]">
          {/* LEFT: Messages List */}
          <aside
            className={`min-w-0 flex-col border-[var(--color-border)] xl:flex xl:min-h-0 xl:border-r ${
              showThreadOnCompact ? "hidden" : "flex"
            }`}
          >
            {/* Search & single-line scrollable filter tabs */}
            <div className="shrink-0 space-y-3 border-b border-[var(--color-border)] p-4">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher..."
                  className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/40 pr-8 pl-9 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-colors focus:border-[var(--color-primary)] focus:bg-white focus:ring-2 focus:ring-[var(--color-primary)]/15 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] cursor-pointer"
                    aria-label="Effacer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                {filterTabs.map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? "bg-[var(--color-primary)] text-white"
                          : "bg-[var(--color-bg-subtle)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`text-[11px] ${
                          active ? "text-white/80" : "text-[var(--color-text-muted)]"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rows */}
            <div className="divide-y divide-[var(--color-border)] overflow-y-auto xl:flex-1">
              {filteredMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                  <MessageSquare className="h-6 w-6 text-[var(--color-text-muted)]" />
                  <p className="mt-2.5 text-sm font-medium text-[var(--color-text-primary)]">
                    Aucun message trouvé
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    Modifiez votre recherche ou changez de filtre.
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
                      className={`flex w-full min-w-0 items-start gap-3 px-4 py-3.5 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[var(--color-primary-soft)]/70"
                          : "hover:bg-[var(--color-bg-subtle)]/70"
                      }`}
                    >
                      {/* Avatar */}
                      <div
                        className={`relative mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                          isSelected
                            ? "bg-[var(--color-primary)] text-white"
                            : "bg-[var(--color-bg-subtle)] text-[var(--color-text-secondary)]"
                        }`}
                      >
                        {getInitials(msg.fullName)}
                        {isUnread && (
                          <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[var(--color-primary)] ring-2 ring-white" />
                        )}
                      </div>

                      {/* Text column */}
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

                        <p className="mt-0.5 truncate text-xs text-[var(--color-text-muted)]">
                          {msg.message}
                        </p>

                        <div className="mt-2 flex items-center gap-2">
                          <ContentStatusBadge status={msg.status} />
                          {replyCount > 0 && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--color-text-muted)]">
                              <Reply className="h-3 w-3" />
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

          {/* RIGHT: Conversation & Reply Page */}
          <section
            className={`min-w-0 flex-col bg-white xl:flex xl:min-h-0 ${
              showThreadOnCompact ? "flex" : "hidden"
            }`}
          >
            {!activeMessage ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-bg-subtle)] text-[var(--color-text-muted)]">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-[var(--color-text-primary)]">
                  Aucune conversation ouverte
                </h3>
                <p className="mt-1 max-w-xs text-xs text-[var(--color-text-muted)]">
                  Sélectionnez un message à gauche pour consulter le fil et répondre par e-mail.
                </p>
              </div>
            ) : (
              <>
                {/* Action Toolbar */}
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3 sm:px-6">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShowThreadOnCompact(false)}
                      className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white px-2.5 py-1.5 text-xs font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)] xl:hidden cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Messages
                    </button>
                    <ContentStatusBadge status={activeMessage.status} />
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {activeMessage.status !== "replied" && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={updatingStatus}
                        onClick={() => handleQuickStatus("replied")}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Répondu</span>
                      </Button>
                    )}

                    <button
                      type="button"
                      disabled={updatingStatus}
                      onClick={() =>
                        handleQuickStatus(
                          activeMessage.status === "new" ? "read" : "new"
                        )
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)] cursor-pointer"
                      title={
                        activeMessage.status === "new"
                          ? "Marquer comme lu"
                          : "Marquer comme non lu"
                      }
                      aria-label={
                        activeMessage.status === "new"
                          ? "Marquer comme lu"
                          : "Marquer comme non lu"
                      }
                    >
                      {activeMessage.status === "new" ? (
                        <MailOpen className="h-4 w-4" />
                      ) : (
                        <Mail className="h-4 w-4" />
                      )}
                    </button>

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
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)] cursor-pointer"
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
                        <ArchiveRestore className="h-4 w-4" />
                      ) : (
                        <Archive className="h-4 w-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onRequestDelete(activeMessage)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-error)]/40 hover:bg-[var(--color-error-soft)] hover:text-[var(--color-error)] cursor-pointer"
                      title="Supprimer"
                      aria-label="Supprimer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Subject & Sender Summary */}
                <div className="shrink-0 border-b border-[var(--color-border)] px-4 py-4 sm:px-6">
                  <h3 className="break-words text-base font-semibold text-[var(--color-text-primary)] sm:text-lg">
                    {activeMessage.subject}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--color-text-secondary)]">
                    <span className="font-semibold text-[var(--color-text-primary)]">
                      {activeMessage.fullName}
                    </span>
                    <a
                      href={`mailto:${activeMessage.email}`}
                      className="break-all text-[var(--color-primary)] hover:underline"
                    >
                      {activeMessage.email}
                    </a>
                    {activeMessage.organization && (
                      <span>· {activeMessage.organization}</span>
                    )}
                    <span className="text-[var(--color-text-muted)]">
                      · {formatDateTime(activeMessage.createdAt)}
                    </span>
                  </div>
                </div>

                {/* Conversation Thread */}
                <div className="min-h-[260px] flex-1 space-y-5 overflow-y-auto bg-[var(--color-bg-subtle)]/35 px-4 py-5 sm:px-6">
                  {/* Original client message */}
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[11px] font-semibold text-[var(--color-text-secondary)]">
                      {getInitials(activeMessage.fullName)}
                    </div>
                    <div className="min-w-0 max-w-[85%] space-y-1 sm:max-w-[75%]">
                      <div className="flex items-center gap-2 text-[11px] text-[var(--color-text-muted)]">
                        <span className="font-medium text-[var(--color-text-secondary)]">
                          {activeMessage.fullName}
                        </span>
                        <span>{formatDateTime(activeMessage.createdAt)}</span>
                      </div>
                      <div className="break-words rounded-2xl rounded-tl-sm border border-[var(--color-border)] bg-white px-4 py-3 text-sm leading-relaxed text-[var(--color-text-primary)] whitespace-pre-wrap shadow-[var(--shadow-sm)]">
                        {activeMessage.message}
                      </div>
                    </div>
                  </div>

                  {/* Admin replies */}
                  {loadingReplies ? (
                    <div className="flex items-center justify-center gap-2 py-6 text-xs text-[var(--color-text-muted)]">
                      <Spinner className="h-4 w-4" />
                      Chargement des réponses...
                    </div>
                  ) : (
                    replies.map((reply) => (
                      <div
                        key={reply.id}
                        className="flex flex-col items-end space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-end gap-2 text-[11px] text-[var(--color-text-muted)]">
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
                          <span>{formatDateTime(reply.createdAt)}</span>
                        </div>
                        <div
                          className={`min-w-0 max-w-[85%] break-words rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap shadow-[var(--shadow-sm)] sm:max-w-[75%] ${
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
                                className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 text-[11px] font-medium text-[var(--color-error)] ring-1 ring-[var(--color-error)]/30 hover:bg-red-50 disabled:opacity-60 cursor-pointer"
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

                {/* Reply Composer */}
                <div className="shrink-0 space-y-2.5 border-t border-[var(--color-border)] bg-white px-4 py-4 sm:px-6">
                  {!smtpConfigured && (
                    <Alert variant="warning">
                      SMTP non configuré. Utilisez le lien « Messagerie » ci-dessous pour répondre.
                    </Alert>
                  )}

                  {sendError && <Alert variant="error">{sendError}</Alert>}

                  {editingSubject && (
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Objet de la réponse"
                      className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/15 focus:outline-none"
                    />
                  )}

                  <textarea
                    ref={composerRef}
                    rows={3}
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder={`Répondre à ${activeMessage.fullName}...`}
                    className="w-full resize-none rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/30 px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-colors focus:border-[var(--color-primary)] focus:bg-white focus:ring-2 focus:ring-[var(--color-primary)]/15 focus:outline-none"
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => setEditingSubject((v) => !v)}
                        className="font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] cursor-pointer"
                      >
                        {editingSubject ? "Masquer l'objet" : "Modifier l'objet"}
                      </button>
                      <a
                        href={mailtoHref}
                        className="inline-flex items-center gap-1 font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Messagerie
                      </a>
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
      </div>
    </div>
  );
}
