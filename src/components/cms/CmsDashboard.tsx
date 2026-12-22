"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  ExternalLink,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Plus,
  Reply,
  Send,
  Settings,
  Trash2,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import {
  Badge,
  Button,
  Card,
  ConfirmModal,
  EmptyState,
  Toast,
} from "@/components/ui";
import { ContentForm, type ContentFormInitial } from "./ContentForm";
import { ContentStatusBadge } from "./ContentStatusBadge";
import { ContentTable } from "./ContentTable";
import { MediaLibraryView } from "./MediaLibraryView";
import { MessageConversationModal } from "./MessageConversationModal";
import { SiteSettingsView } from "./SiteSettingsView";
import { NewsletterManager } from "./newsletter/NewsletterManager";
import type {
  NewsletterCampaignRow,
  NewsletterSettingsData,
  NewsletterSubscriberRow,
  SmtpStatusData,
} from "./newsletter/types";
import type {
  ArticleAdminRow,
  ContentType,
  MediaAssetRow,
  MessageAdminRow,
  ProjectAdminRow,
  SiteProfileRow,
} from "./types";

type NavSection =
  | "dashboard"
  | "articles"
  | "projects"
  | "newsletter"
  | "media"
  | "messages"
  | "settings";

interface CmsDashboardProps {
  session: { email: string; name: string };
  initialArticles: ArticleAdminRow[];
  initialProjects: ProjectAdminRow[];
  initialMessages: MessageAdminRow[];
  initialMedia: MediaAssetRow[];
  initialProfile: SiteProfileRow | null;
  subscriberCount: number;
  initialNewsletter?: {
    subscribers: NewsletterSubscriberRow[];
    campaigns: NewsletterCampaignRow[];
    settings: NewsletterSettingsData;
    smtp: SmtpStatusData;
  };
}

export function CmsDashboard({
  session,
  initialArticles,
  initialProjects,
  initialMessages,
  initialMedia,
  initialProfile,
  subscriberCount,
  initialNewsletter,
}: CmsDashboardProps) {
  const [section, setSection] = useState<NavSection>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSidebarOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [sidebarOpen]);

  const [articles, setArticles] = useState<ArticleAdminRow[]>(initialArticles);
  const [projects, setProjects] = useState<ProjectAdminRow[]>(initialProjects);
  const [messages, setMessages] = useState<MessageAdminRow[]>(initialMessages);
  const [liveSubscriberCount, setLiveSubscriberCount] = useState(subscriberCount);

  // Active editor state (single reusable ContentForm)
  const [editorState, setEditorState] = useState<{
    type: ContentType;
    initial: ContentFormInitial | null;
  } | null>(null);

  const [deleteMsgTarget, setDeleteMsgTarget] =
    useState<MessageAdminRow | null>(null);
  const [deletingMsg, setDeletingMsg] = useState(false);
  const [replyMsgTarget, setReplyMsgTarget] =
    useState<MessageAdminRow | null>(null);
  const [replyingMsg, setReplyingMsg] = useState(false);
  const [conversationMsg, setConversationMsg] =
    useState<MessageAdminRow | null>(null);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const [toast, setToast] = useState<{
    open: boolean;
    variant: "success" | "error";
    text: string;
  }>({ open: false, variant: "success", text: "" });

  function notify(variant: "success" | "error", text: string) {
    setToast({ open: true, variant, text });
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/";
  }

  function openEditor(type: ContentType, initial: ContentFormInitial | null = null) {
    setEditorState({ type, initial });
    setSidebarOpen(false);
  }

  const navItems: {
    id: NavSection;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    {
      id: "articles",
      label: "Articles / Blog",
      icon: FileText,
      badge: articles.length,
    },
    {
      id: "projects",
      label: "Réalisations",
      icon: FolderKanban,
      badge: projects.length,
    },
    {
      id: "newsletter",
      label: "Newsletter",
      icon: Send,
      badge: liveSubscriberCount,
    },
    { id: "media", label: "Médias", icon: ImageIcon },
    {
      id: "messages",
      label: "Messages",
      icon: Mail,
      badge: messages.filter((m) => m.status === "new").length || undefined,
    },
    { id: "settings", label: "Paramètres", icon: Settings },
  ];

  const sectionLabels: Record<NavSection, string> = {
    dashboard: "Tableau de bord",
    articles: "Articles / Blog",
    projects: "Projets & Réalisations",
    newsletter: "Newsletter & Campagnes",
    media: "Bibliothèque média",
    messages: "Messages & Contacts",
    settings: "Paramètres du site",
  };

  const publishedArticlesCount = articles.filter(
    (a) => a.status === "published" || a.published
  ).length;
  const draftArticlesCount = articles.length - publishedArticlesCount;

  return (
    <div className="flex min-h-screen bg-[var(--color-bg-subtle)]/40">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[var(--color-secondary)]/45 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[var(--color-border)] bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[68px] items-center justify-between border-b border-[var(--color-border)] px-5">
          <BrandMark />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-subtle)] lg:hidden"
            aria-label="Fermer la barre latérale"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3.5" aria-label="Menu CMS">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id && !editorState;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setEditorState(null);
                  setSection(item.id);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-[var(--radius-md)] px-3.5 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--color-primary-soft)] font-semibold text-[var(--color-primary)]"
                    : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === "number" && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      active
                        ? "bg-[var(--color-primary)] text-white"
                        : "bg-[var(--color-bg-subtle)] text-[var(--color-text-secondary)]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[var(--color-border)] p-4 space-y-2.5">
          <div className="px-2">
            <p className="truncate text-xs font-semibold text-[var(--color-text-primary)]">
              {session.name}
            </p>
            <p className="truncate text-[11px] text-[var(--color-text-muted)]">
              {session.email}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setLogoutConfirmOpen(true)}
            className="w-full"
          >
            <LogOut className="h-3.5 w-3.5" />
            Déconnexion
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-[var(--color-border)] bg-white/85 px-5 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)] lg:hidden cursor-pointer"
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-sm font-semibold text-[var(--color-text-primary)] sm:text-base">
                {sectionLabels[section]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-white px-3.5 text-xs font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-subtle)]"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[var(--color-primary)]" />
              <span className="hidden sm:inline">Voir le site</span>
            </Link>
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-x-clip p-4 sm:p-6 lg:p-8">
          <div className="mx-auto min-w-0 w-full max-w-6xl">
            {/* REUSABLE CONTENT EDITOR VIEW */}
            {editorState ? (
              <ContentForm
                type={editorState.type}
                initial={editorState.initial}
                onCancel={() => setEditorState(null)}
                onSaved={(saved) => {
                  if (editorState.type === "article" && saved) {
                    const row = saved as ArticleAdminRow;
                    setArticles((prev) =>
                      prev.some((a) => a.id === row.id)
                        ? prev.map((a) => (a.id === row.id ? row : a))
                        : [row, ...prev]
                    );
                    notify("success", "Article enregistré.");
                  } else if (editorState.type === "project" && saved) {
                    const row = saved as ProjectAdminRow;
                    setProjects((prev) =>
                      prev.some((p) => p.id === row.id)
                        ? prev.map((p) => (p.id === row.id ? row : p))
                        : [row, ...prev]
                    );
                    notify("success", "Projet enregistré.");
                  }
                  setEditorState(null);
                }}
              />
            ) : section === "dashboard" ? (
              <div className="space-y-8">
                {/* Real DB Stats */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                  <Card className="p-4 sm:p-5">
                    <p className="ds-caption font-medium">Articles</p>
                    <p className="ds-h2 mt-1">{articles.length}</p>
                    <p className="ds-caption mt-1 truncate">
                      {publishedArticlesCount} publié
                      {publishedArticlesCount > 1 ? "s" : ""} ·{" "}
                      {draftArticlesCount} brouillon
                      {draftArticlesCount > 1 ? "s" : ""}
                    </p>
                  </Card>
                  <Card className="p-4 sm:p-5">
                    <p className="ds-caption font-medium">Projets</p>
                    <p className="ds-h2 mt-1">{projects.length}</p>
                    <p className="ds-caption mt-1 truncate">Études de cas</p>
                  </Card>
                  <Card className="p-4 sm:p-5">
                    <p className="ds-caption font-medium">Abonnés</p>
                    <p className="ds-h2 mt-1">{subscriberCount}</p>
                    <p className="ds-caption mt-1 truncate">Newsletter</p>
                  </Card>
                  <Card className="p-4 sm:p-5">
                    <p className="ds-caption font-medium">Messages</p>
                    <p className="ds-h2 mt-1">{messages.length}</p>
                    <p className="ds-caption mt-1 truncate">Contacts reçus</p>
                  </Card>
                </div>

                {/* Quick Actions */}
                <Card className="p-6">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                    Actions rapides
                  </h2>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        setSection("articles");
                        openEditor("article");
                      }}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Nouvel article
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSection("projects");
                        openEditor("project");
                      }}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Nouveau projet
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSection("media")}
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      Bibliothèque média
                    </Button>
                  </div>
                </Card>

                {/* Recent Publications & Messages */}
                <div className="grid gap-6 lg:grid-cols-2">
                  <Card className="min-w-0 overflow-hidden p-5 sm:p-6">
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <h3 className="ds-h4">Derniers articles</h3>
                      <button
                        type="button"
                        onClick={() => setSection("articles")}
                        className="shrink-0 text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                      >
                        Tout voir
                      </button>
                    </div>
                    <div className="divide-y divide-[var(--color-border)]">
                      {articles.slice(0, 4).map((a) => (
                        <div
                          key={a.id}
                          className="flex min-w-0 items-center justify-between gap-3 py-3"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSection("articles");
                              openEditor("article", {
                                ...a,
                                summary: a.excerpt,
                              });
                            }}
                            className="min-w-0 flex-1 truncate text-left text-sm font-medium text-[var(--color-text-primary)] hover:text-[var(--color-primary)] cursor-pointer"
                          >
                            {a.title}
                          </button>
                          <span className="shrink-0">
                            <ContentStatusBadge
                              status={a.status || (a.published ? "published" : "draft")}
                            />
                          </span>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card className="min-w-0 overflow-hidden p-5 sm:p-6">
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <h3 className="ds-h4">Derniers messages</h3>
                      <button
                        type="button"
                        onClick={() => setSection("messages")}
                        className="shrink-0 text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                      >
                        Tout voir
                      </button>
                    </div>
                    <div className="divide-y divide-[var(--color-border)]">
                      {messages.slice(0, 4).map((m) => (
                        <div
                          key={m.id}
                          className="flex min-w-0 items-center justify-between gap-3 py-3"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-[var(--color-text-primary)]">
                              {m.subject}
                            </p>
                            <p className="ds-caption truncate">
                              {m.fullName} · {m.email}
                            </p>
                          </div>
                          <span className="shrink-0">
                            <ContentStatusBadge status={m.status} />
                          </span>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              </div>
            ) : section === "articles" ? (
              <ContentTable
                title="Articles / Blog"
                createLabel="Nouvel article"
                supportsBulk
                emptyTitle="Aucun article"
                emptyDescription="Rédigez votre premier article avec l'éditeur visuel."
                rows={articles.map((a) => ({
                  id: a.id,
                  title: a.title,
                  subtitle: a.readTime,
                  category: a.category,
                  status: a.status || (a.published ? "published" : "draft"),
                  coverImage: a.coverImage,
                  createdAt: a.createdAt,
                  updatedAt: a.updatedAt,
                  previewHref: `/blog/${a.slug}`,
                }))}
                onCreate={() => openEditor("article")}
                onEdit={(id) => {
                  const found = articles.find((a) => a.id === id);
                  if (found) {
                    openEditor("article", { ...found, summary: found.excerpt });
                  }
                }}
                onDuplicate={async (id) => {
                  const res = await fetch("/api/admin/articles", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "duplicate", id }),
                  });
                  const data = await res.json();
                  if (data.ok && data.article) {
                    setArticles((prev) => [data.article, ...prev]);
                    notify("success", "Article dupliqué en brouillon.");
                  }
                }}
                onTogglePublish={async (id, current) => {
                  const next = current === "published" ? "draft" : "published";
                  const res = await fetch("/api/admin/articles", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id, status: next }),
                  });
                  const data = await res.json();
                  if (data.ok && data.article) {
                    setArticles((prev) =>
                      prev.map((a) => (a.id === id ? data.article : a))
                    );
                    notify("success", "Statut mis à jour.");
                  }
                }}
                onDelete={async (id) => {
                  await fetch(`/api/admin/articles?id=${id}`, {
                    method: "DELETE",
                  });
                  setArticles((prev) => prev.filter((a) => a.id !== id));
                  notify("success", "Article supprimé.");
                }}
                onBulkAction={async (ids, bulkAction) => {
                  await fetch("/api/admin/articles", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ ids, bulkAction }),
                  });
                  if (bulkAction === "delete") {
                    setArticles((prev) => prev.filter((a) => !ids.includes(a.id)));
                  } else {
                    setArticles((prev) =>
                      prev.map((a) =>
                        ids.includes(a.id)
                          ? {
                              ...a,
                              status: bulkAction,
                              published: bulkAction === "published",
                            }
                          : a
                      )
                    );
                  }
                  notify("success", "Action groupée appliquée.");
                }}
              />
            ) : section === "projects" ? (
              <ContentTable
                title="Projets & Réalisations"
                createLabel="Nouveau projet"
                emptyTitle="Aucun projet"
                emptyDescription="Ajoutez une étude de cas pour la présenter sur votre portfolio."
                rows={projects.map((p) => ({
                  id: p.id,
                  title: p.title,
                  subtitle: `${p.client} · ${p.year}`,
                  category: p.category,
                  status: p.status || (p.published ? "published" : "draft"),
                  coverImage: p.coverImage,
                  createdAt: p.createdAt,
                  updatedAt: p.updatedAt,
                  previewHref: `/projets/${p.slug}`,
                }))}
                onCreate={() => openEditor("project")}
                onEdit={(id) => {
                  const found = projects.find((p) => p.id === id);
                  if (found) openEditor("project", found);
                }}
                onDuplicate={async (id) => {
                  const res = await fetch("/api/admin/projects", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "duplicate", id }),
                  });
                  const data = await res.json();
                  if (data.ok && data.project) {
                    setProjects((prev) => [data.project, ...prev]);
                    notify("success", "Projet dupliqué en brouillon.");
                  }
                }}
                onTogglePublish={async (id, current) => {
                  const next = current === "published" ? "draft" : "published";
                  const res = await fetch("/api/admin/projects", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id, status: next }),
                  });
                  const data = await res.json();
                  if (data.ok && data.project) {
                    setProjects((prev) =>
                      prev.map((p) => (p.id === id ? data.project : p))
                    );
                    notify("success", "Statut du projet mis à jour.");
                  }
                }}
                onDelete={async (id) => {
                  await fetch(`/api/admin/projects?id=${id}`, {
                    method: "DELETE",
                  });
                  setProjects((prev) => prev.filter((p) => p.id !== id));
                  notify("success", "Projet supprimé.");
                }}
              />
            ) : section === "media" ? (
              <MediaLibraryView
                initialMedia={initialMedia}
                onNotify={notify}
              />
            ) : section === "messages" ? (
              <div className="space-y-4">
                <h2 className="ds-h3">Messages &amp; Contacts</h2>
                {messages.length === 0 ? (
                  <EmptyState
                    icon={<Mail className="h-5 w-5" />}
                    title="Aucun message"
                    description="Les messages envoyés depuis le formulaire de contact apparaîtront ici."
                  />
                ) : (
                  messages.map((msg) => (
                    <Card key={msg.id} className="p-6">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <ContentStatusBadge status={msg.status} />
                            <Badge variant="neutral">{msg.serviceType}</Badge>
                          </div>
                          <h3 className="ds-h4 mt-2.5">{msg.subject}</h3>
                          <p className="ds-caption mt-0.5">
                            De{" "}
                            <strong className="font-semibold text-[var(--color-text-primary)]">
                              {msg.fullName}
                            </strong>{" "}
                            ({msg.email})
                            {msg.organization ? ` · ${msg.organization}` : ""}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={() => setConversationMsg(msg)}
                          >
                            <Reply className="h-3.5 w-3.5" />
                            Répondre
                          </Button>
                          {msg.status !== "replied" && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setReplyMsgTarget(msg)}
                            >
                              <Check className="h-3.5 w-3.5" />
                              Marquer répondu
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteMsgTarget(msg)}
                            className="px-2.5 text-[var(--color-text-muted)] hover:bg-[var(--color-error-soft)] hover:text-[var(--color-error)]"
                            aria-label="Supprimer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <p className="ds-body-sm mt-4 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/50 p-4 text-[var(--color-text-primary)]!">
                        {msg.message}
                      </p>
                    </Card>
                  ))
                )}
              </div>
            ) : section === "newsletter" ? (
              <NewsletterManager
                initialData={initialNewsletter}
                onNotify={notify}
                onSubscriberCountChange={setLiveSubscriberCount}
              />
            ) : (
              <SiteSettingsView
                initialProfile={initialProfile}
                onNotify={notify}
              />
            )}
          </div>
        </main>
      </div>

      <ConfirmModal
        open={Boolean(deleteMsgTarget)}
        onClose={() => setDeleteMsgTarget(null)}
        loading={deletingMsg}
        title="Supprimer ce message ?"
        description={
          deleteMsgTarget
            ? `Supprimer le message « ${deleteMsgTarget.subject} » ?`
            : ""
        }
        onConfirm={async () => {
          if (!deleteMsgTarget) return;
          setDeletingMsg(true);
          try {
            await fetch(`/api/admin/messages?id=${deleteMsgTarget.id}`, {
              method: "DELETE",
            });
            setMessages((prev) =>
              prev.filter((m) => m.id !== deleteMsgTarget.id)
            );
            setDeleteMsgTarget(null);
            notify("success", "Message supprimé.");
          } finally {
            setDeletingMsg(false);
          }
        }}
      />

      <ConfirmModal
        open={Boolean(replyMsgTarget)}
        onClose={() => setReplyMsgTarget(null)}
        loading={replyingMsg}
        confirmVariant="primary"
        confirmLabel="Marquer comme répondu"
        title="Confirmer le changement de statut"
        description={
          replyMsgTarget
            ? `Marquer le message de ${replyMsgTarget.fullName} comme répondu ?`
            : ""
        }
        onConfirm={async () => {
          if (!replyMsgTarget) return;
          setReplyingMsg(true);
          try {
            await fetch("/api/admin/messages", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                id: replyMsgTarget.id,
                status: "replied",
              }),
            });
            setMessages((prev) =>
              prev.map((m) =>
                m.id === replyMsgTarget.id ? { ...m, status: "replied" } : m
              )
            );
            setReplyMsgTarget(null);
            notify("success", "Message marqué comme répondu.");
          } finally {
            setReplyingMsg(false);
          }
        }}
      />

      <MessageConversationModal
        message={conversationMsg}
        smtpConfigured={Boolean(initialNewsletter?.smtp?.configured)}
        onClose={() => setConversationMsg(null)}
        onReplied={(messageId) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === messageId ? { ...m, status: "replied" } : m
            )
          );
          setConversationMsg((prev) =>
            prev && prev.id === messageId
              ? { ...prev, status: "replied" }
              : prev
          );
        }}
        onNotify={notify}
      />

      <ConfirmModal
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        confirmVariant="danger"
        confirmLabel="Se déconnecter"
        title="Confirmer la déconnexion"
        description="Voulez-vous fermer votre session administrateur ?"
        onConfirm={handleLogout}
      />

      <Toast
        open={toast.open}
        message={toast.text}
        variant={toast.variant}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
