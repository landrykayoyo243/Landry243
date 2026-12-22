"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  Eye,
  FileEdit,
  History,
  Mail,
  Plus,
  Search,
  Send,
  Settings,
  Trash2,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  ConfirmModal,
  EmptyState,
  Input,
  Modal,
  Select,
  Textarea,
} from "@/components/ui";
import { NewsletterCampaignEditor } from "./NewsletterCampaignEditor";
import type {
  NewsletterCampaignRow,
  NewsletterDeliveryLogRow,
  NewsletterSettingsData,
  NewsletterSubscriberRow,
  SmtpStatusData,
} from "./types";

type SubTab =
  | "overview"
  | "subscribers"
  | "campaigns"
  | "drafts"
  | "scheduled"
  | "history"
  | "settings";

interface NewsletterManagerProps {
  initialData?: {
    subscribers: NewsletterSubscriberRow[];
    campaigns: NewsletterCampaignRow[];
    settings: NewsletterSettingsData;
    smtp: SmtpStatusData;
  };
  onNotify: (variant: "success" | "error", text: string) => void;
  onSubscriberCountChange?: (count: number) => void;
}

const subStatusBadge: Record<
  string,
  { label: string; variant: "success" | "warning" | "danger" | "neutral" }
> = {
  active: { label: "Actif", variant: "success" },
  unsubscribed: { label: "Désabonné", variant: "neutral" },
  pending: { label: "En attente", variant: "warning" },
  invalid: { label: "Invalide", variant: "danger" },
};

const campaignStatusBadge: Record<
  string,
  { label: string; variant: "success" | "warning" | "danger" | "accent" | "neutral" }
> = {
  draft: { label: "Brouillon", variant: "neutral" },
  scheduled: { label: "Programmée", variant: "warning" },
  sending: { label: "En cours d'envoi", variant: "accent" },
  sent: { label: "Envoyée", variant: "success" },
  partial: { label: "Partiellement envoyée", variant: "warning" },
  failed: { label: "Échec", variant: "danger" },
};

function fmtDate(val?: string | null): string {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function NewsletterManager({
  initialData,
  onNotify,
  onSubscriberCountChange,
}: NewsletterManagerProps) {
  const [tab, setTab] = useState<SubTab>("overview");
  const [loading, setLoading] = useState(!initialData);

  const [subscribers, setSubscribers] = useState<NewsletterSubscriberRow[]>(
    initialData?.subscribers ?? []
  );
  const [campaigns, setCampaigns] = useState<NewsletterCampaignRow[]>(
    initialData?.campaigns ?? []
  );
  const [settings, setSettings] = useState<NewsletterSettingsData>(
    initialData?.settings ?? {
      newsletterName: "La Newsletter Landry Net",
      senderName: "Landry Kayoyo — Landry Net",
      senderEmail: "",
      replyTo: "",
      footerText: "",
      contactInfo: "",
      includeSocialLinks: true,
    }
  );
  const [smtp, setSmtp] = useState<SmtpStatusData | null>(
    initialData?.smtp ?? null
  );

  // Campaign editor state
  const [editingCampaign, setEditingCampaign] =
    useState<NewsletterCampaignRow | null | undefined>(undefined);

  // Subscriber filters & modals
  const [subQuery, setSubQuery] = useState("");
  const [subStatusFilter, setSubStatusFilter] = useState("all");
  const [subSort, setSubSort] = useState<"newest" | "oldest" | "email">("newest");
  const [detailSub, setDetailSub] = useState<NewsletterSubscriberRow | null>(null);
  const [addSubOpen, setAddSubOpen] = useState(false);
  const [newSubEmail, setNewSubEmail] = useState("");
  const [newSubName, setNewSubName] = useState("");
  const [newSubConsent, setNewSubConsent] = useState(false);
  const [savingSub, setSavingSub] = useState(false);
  const [editSubTarget, setEditSubTarget] =
    useState<NewsletterSubscriberRow | null>(null);
  const [editSubName, setEditSubName] = useState("");
  const [editSubStatus, setEditSubStatus] = useState("active");
  const [deleteSubTarget, setDeleteSubTarget] =
    useState<NewsletterSubscriberRow | null>(null);

  // Campaign detail logs & delete
  const [campaignDetail, setCampaignDetail] = useState<{
    campaign: NewsletterCampaignRow;
    logs: NewsletterDeliveryLogRow[];
  } | null>(null);
  const [deleteCampaignTarget, setDeleteCampaignTarget] =
    useState<NewsletterCampaignRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Settings form
  const [savingSettings, setSavingSettings] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);

  async function loadAll(silent = false) {
    if (!silent) setLoading(true);
    try {
      const [subRes, campRes, setRes] = await Promise.all([
        fetch("/api/admin/newsletter/subscribers"),
        fetch("/api/admin/newsletter/campaigns"),
        fetch("/api/admin/newsletter/settings"),
      ]);
      const [subData, campData, setData] = await Promise.all([
        subRes.json(),
        campRes.json(),
        setRes.json(),
      ]);
      if (subData.ok) {
        setSubscribers(subData.subscribers || []);
        onSubscriberCountChange?.((subData.subscribers || []).length);
      }
      if (campData.ok) setCampaigns(campData.campaigns || []);
      if (setData.ok) {
        if (setData.settings) setSettings(setData.settings);
        if (setData.smtp) setSmtp(setData.smtp);
      }
    } catch {
      onNotify("error", "Impossible de charger les données Newsletter.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll(Boolean(initialData));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Real DB statistics
  const stats = useMemo(() => {
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const active = subscribers.filter(
      (s) => s.active && s.status === "active"
    ).length;
    const unsubscribed = subscribers.filter(
      (s) => s.status === "unsubscribed" || !s.active
    ).length;
    const recentNew = subscribers.filter(
      (s) => new Date(s.createdAt).getTime() >= thirtyDaysAgo
    ).length;

    const sent = campaigns.filter((c) => c.status === "sent").length;
    const scheduled = campaigns.filter((c) => c.status === "scheduled").length;
    const drafts = campaigns.filter((c) => c.status === "draft").length;

    const totalTargeted = campaigns.reduce(
      (acc, c) => acc + (c.totalRecipients || 0),
      0
    );
    const totalDelivered = campaigns.reduce(
      (acc, c) => acc + (c.sentCount || 0),
      0
    );
    const totalFailed = campaigns.reduce(
      (acc, c) => acc + (c.failedCount || 0),
      0
    );
    const deliveryRate =
      totalTargeted > 0
        ? Math.round((totalDelivered / totalTargeted) * 100)
        : null;

    return {
      totalSubs: subscribers.length,
      active,
      recentNew,
      unsubscribed,
      sent,
      scheduled,
      drafts,
      totalDelivered,
      totalFailed,
      deliveryRate,
    };
  }, [subscribers, campaigns]);

  const filteredSubscribers = useMemo(() => {
    const q = subQuery.trim().toLowerCase();
    const list = subscribers.filter((s) => {
      const matchesStatus =
        subStatusFilter === "all" || s.status === subStatusFilter;
      const matchesQuery =
        !q ||
        s.email.toLowerCase().includes(q) ||
        (s.name || "").toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });

    if (subSort === "email") {
      return [...list].sort((a, b) => a.email.localeCompare(b.email));
    }
    if (subSort === "oldest") {
      return [...list].sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    }
    return list;
  }, [subscribers, subQuery, subStatusFilter, subSort]);

  const filteredCampaigns = useMemo(() => {
    if (tab === "drafts") return campaigns.filter((c) => c.status === "draft");
    if (tab === "scheduled")
      return campaigns.filter((c) => c.status === "scheduled");
    if (tab === "history")
      return campaigns.filter((c) =>
        ["sent", "partial", "failed", "sending"].includes(c.status)
      );
    return campaigns;
  }, [campaigns, tab]);

  async function handleAddSubscriber() {
    if (!newSubEmail.trim()) return;
    setSavingSub(true);
    try {
      const res = await fetch("/api/admin/newsletter/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: newSubEmail.trim(),
          name: newSubName.trim() || null,
          status: "active",
          source: "admin",
          consentConfirmed: newSubConsent,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Impossible d'ajouter l'abonné.");
      }
      setSubscribers((prev) => [data.subscriber, ...prev]);
      setAddSubOpen(false);
      setNewSubEmail("");
      setNewSubName("");
      setNewSubConsent(false);
      onNotify("success", "Abonné ajouté avec succès.");
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erreur lors de l'ajout."
      );
    } finally {
      setSavingSub(false);
    }
  }

  async function handleUpdateSubscriber() {
    if (!editSubTarget) return;
    setSavingSub(true);
    try {
      const res = await fetch(
        `/api/admin/newsletter/subscribers/${editSubTarget.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: editSubName.trim() || null,
            status: editSubStatus,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Mise à jour impossible.");
      }
      setSubscribers((prev) =>
        prev.map((s) => (s.id === data.subscriber.id ? data.subscriber : s))
      );
      setEditSubTarget(null);
      onNotify("success", "Abonné mis à jour.");
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erreur de mise à jour."
      );
    } finally {
      setSavingSub(false);
    }
  }

  async function handleDeleteSubscriber() {
    if (!deleteSubTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/newsletter/subscribers/${deleteSubTarget.id}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error();
      setSubscribers((prev) => prev.filter((s) => s.id !== deleteSubTarget.id));
      setDeleteSubTarget(null);
      onNotify("success", "Abonné supprimé.");
    } catch {
      onNotify("error", "Impossible de supprimer cet abonné.");
    } finally {
      setDeleting(false);
    }
  }

  function handleExportCsv() {
    const authorized = subscribers.filter(
      (s) => s.active && s.status === "active"
    );
    const header = "email,nom,statut,source,date_inscription\n";
    const rows = authorized
      .map((s) =>
        [
          `"${s.email.replace(/"/g, '""')}"`,
          `"${(s.name || "").replace(/"/g, '""')}"`,
          s.status,
          s.source,
          s.createdAt,
        ].join(",")
      )
      .join("\n");
    const blob = new Blob([header + rows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `abonnes-newsletter-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify("success", `${authorized.length} abonné(s) actif(s) exporté(s).`);
  }

  async function handleDuplicateCampaign(c: NewsletterCampaignRow) {
    try {
      const res = await fetch("/api/admin/newsletter/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${c.name} (copie)`,
          subject: c.subject,
          preheader: c.preheader,
          content: c.content,
          senderName: c.senderName,
          senderEmail: c.senderEmail,
          replyTo: c.replyTo,
          audience: "active",
          status: "draft",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error();
      setCampaigns((prev) => [data.campaign, ...prev]);
      onNotify("success", "Campagne dupliquée en brouillon.");
    } catch {
      onNotify("error", "Impossible de dupliquer la campagne.");
    }
  }

  async function handleCancelSchedule(c: NewsletterCampaignRow) {
    try {
      const res = await fetch(`/api/admin/newsletter/campaigns/${c.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "draft", scheduledAt: null }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error();
      setCampaigns((prev) =>
        prev.map((row) => (row.id === c.id ? data.campaign : row))
      );
      onNotify("success", "Programmation annulée (remise en brouillon).");
    } catch {
      onNotify("error", "Impossible d'annuler la programmation.");
    }
  }

  async function handleOpenCampaignDetail(c: NewsletterCampaignRow) {
    try {
      const res = await fetch(`/api/admin/newsletter/campaigns/${c.id}`);
      const data = await res.json();
      if (data.ok) {
        setCampaignDetail({ campaign: data.campaign, logs: data.logs || [] });
      }
    } catch {
      onNotify("error", "Impossible de charger les détails d'envoi.");
    }
  }

  async function handleDeleteCampaign() {
    if (!deleteCampaignTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/newsletter/campaigns/${deleteCampaignTarget.id}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error();
      setCampaigns((prev) =>
        prev.filter((c) => c.id !== deleteCampaignTarget.id)
      );
      setDeleteCampaignTarget(null);
      onNotify("success", "Campagne supprimée.");
    } catch {
      onNotify("error", "Impossible de supprimer la campagne.");
    } finally {
      setDeleting(false);
    }
  }

  async function handleSaveSettings() {
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/newsletter/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Erreur d'enregistrement.");
      }
      setSettings(data.settings);
      onNotify("success", "Paramètres Newsletter enregistrés.");
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erreur de sauvegarde."
      );
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleTestSmtp() {
    setTestingSmtp(true);
    try {
      const res = await fetch("/api/admin/newsletter/settings", {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Connexion SMTP échouée.");
      }
      onNotify("success", "Connexion au serveur SMTP vérifiée avec succès.");
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Échec du test SMTP."
      );
    } finally {
      setTestingSmtp(false);
    }
  }

  // If editing/creating a campaign
  if (editingCampaign !== undefined) {
    return (
      <NewsletterCampaignEditor
        initial={editingCampaign}
        settings={settings}
        activeSubscribersCount={stats.active}
        onCancel={() => setEditingCampaign(undefined)}
        onSaved={(saved, mode) => {
          setCampaigns((prev) => {
            const exists = prev.some((c) => c.id === saved.id);
            return exists
              ? prev.map((c) => (c.id === saved.id ? saved : c))
              : [saved, ...prev];
          });
          if (mode === "close" || mode === "sent") {
            setEditingCampaign(undefined);
            loadAll();
          }
        }}
        onNotify={onNotify}
      />
    );
  }

  const tabs: { id: SubTab; label: string; icon: typeof BarChart3 }[] = [
    { id: "overview", label: "Vue d'ensemble", icon: BarChart3 },
    { id: "subscribers", label: "Abonnés", icon: Users },
    { id: "campaigns", label: "Campagnes", icon: Mail },
    { id: "drafts", label: "Brouillons", icon: FileEdit },
    { id: "scheduled", label: "Programmées", icon: CalendarClock },
    { id: "history", label: "Historique", icon: History },
    { id: "settings", label: "Paramètres", icon: Settings },
  ];

  return (
    <div className="space-y-6">
      {/* Sub-navigation + Create CTA */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--color-secondary)] text-white"
                    : "border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => setEditingCampaign(null)}
        >
          <Plus className="h-3.5 w-3.5" />
          Créer une newsletter
        </Button>
      </div>

      {loading ? (
        <Card className="p-8 text-center text-sm text-[var(--color-text-secondary)]">
          Chargement du module Newsletter...
        </Card>
      ) : (
        <>
          {/* 1. OVERVIEW */}
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card className="p-5">
                  <p className="text-xs font-medium text-[var(--color-text-muted)]">
                    Total abonnés
                  </p>
                  <p className="mt-2 font-serif text-3xl font-medium text-[var(--color-text-primary)]">
                    {stats.totalSubs}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                    {stats.recentNew} nouveau(x) sur 30 jours
                  </p>
                </Card>

                <Card className="p-5">
                  <p className="text-xs font-medium text-[var(--color-text-muted)]">
                    Abonnés actifs
                  </p>
                  <p className="mt-2 font-serif text-3xl font-medium text-[var(--color-success)]">
                    {stats.active}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                    {stats.unsubscribed} désabonné(s) / inactif(s)
                  </p>
                </Card>

                <Card className="p-5">
                  <p className="text-xs font-medium text-[var(--color-text-muted)]">
                    Campagnes envoyées
                  </p>
                  <p className="mt-2 font-serif text-3xl font-medium text-[var(--color-primary)]">
                    {stats.sent}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                    {stats.scheduled} programmée(s) · {stats.drafts} brouillon(s)
                  </p>
                </Card>

                <Card className="p-5">
                  <p className="text-xs font-medium text-[var(--color-text-muted)]">
                    E-mails livrés
                  </p>
                  <p className="mt-2 font-serif text-3xl font-medium text-[var(--color-text-primary)]">
                    {stats.totalDelivered}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                    {stats.deliveryRate !== null
                      ? `${stats.deliveryRate}% de livraison`
                      : "Aucun envoi enregistré"}
                  </p>
                </Card>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <Card className="p-5 sm:p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="ds-h4">Dernières campagnes</h3>
                    <button
                      type="button"
                      onClick={() => setTab("campaigns")}
                      className="text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                    >
                      Tout voir
                    </button>
                  </div>
                  {campaigns.length === 0 ? (
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      Aucune campagne créée pour le moment.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[var(--color-border)]">
                      {campaigns.slice(0, 4).map((c) => {
                        const badge =
                          campaignStatusBadge[c.status] ||
                          campaignStatusBadge.draft;
                        return (
                          <li
                            key={c.id}
                            className="flex items-center justify-between gap-3 py-2.5"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-[var(--color-text-primary)]">
                                {c.name}
                              </p>
                              <p className="truncate text-[11px] text-[var(--color-text-muted)]">
                                {c.subject}
                              </p>
                            </div>
                            <Badge variant={badge.variant}>{badge.label}</Badge>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </Card>

                <Card className="p-5 sm:p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="ds-h4">Derniers abonnés</h3>
                    <button
                      type="button"
                      onClick={() => setTab("subscribers")}
                      className="text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                    >
                      Tout voir
                    </button>
                  </div>
                  {subscribers.length === 0 ? (
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      Aucun abonné enregistré pour le moment.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[var(--color-border)]">
                      {subscribers.slice(0, 4).map((s) => {
                        const badge =
                          subStatusBadge[s.status] || subStatusBadge.active;
                        return (
                          <li
                            key={s.id}
                            className="flex items-center justify-between gap-3 py-2.5"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-[var(--color-text-primary)]">
                                {s.email}
                              </p>
                              <p className="truncate text-[11px] text-[var(--color-text-muted)]">
                                {s.name || s.source} · {fmtDate(s.createdAt)}
                              </p>
                            </div>
                            <Badge variant={badge.variant}>{badge.label}</Badge>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </Card>
              </div>
            </div>
          )}

          {/* 2. SUBSCRIBERS */}
          {tab === "subscribers" && (
            <div className="space-y-4">
              <Card className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-1 flex-wrap items-center gap-2.5">
                  <div className="relative min-w-[210px] flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                    <input
                      type="text"
                      value={subQuery}
                      onChange={(e) => setSubQuery(e.target.value)}
                      placeholder="Rechercher par e-mail ou nom..."
                      className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white pl-9 pr-3 text-sm focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                  <Select
                    value={subStatusFilter}
                    onChange={(e) => setSubStatusFilter(e.target.value)}
                    className="w-auto min-w-[150px]"
                  >
                    <option value="all">Tous les statuts</option>
                    <option value="active">Actifs</option>
                    <option value="unsubscribed">Désabonnés</option>
                    <option value="pending">En attente</option>
                    <option value="invalid">Invalides</option>
                  </Select>
                  <Select
                    value={subSort}
                    onChange={(e) =>
                      setSubSort(e.target.value as "newest" | "oldest" | "email")
                    }
                    className="w-auto min-w-[150px]"
                  >
                    <option value="newest">Plus récents</option>
                    <option value="oldest">Plus anciens</option>
                    <option value="email">E-mail (A-Z)</option>
                  </Select>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleExportCsv}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Exporter CSV
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setAddSubOpen(true)}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Ajouter un abonné
                  </Button>
                </div>
              </Card>

              {filteredSubscribers.length === 0 ? (
                <EmptyState
                  icon={<Users className="h-6 w-6" />}
                  title="Aucun abonné trouvé"
                  description="Les inscriptions depuis votre site apparaîtront automatiquement ici."
                />
              ) : (
                <>
                  {/* Desktop Table */}
                  <Card className="hidden overflow-hidden md:block">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                          <tr>
                            <th className="px-4 py-3">E-mail</th>
                            <th className="px-4 py-3">Nom</th>
                            <th className="px-4 py-3">Statut</th>
                            <th className="px-4 py-3">Source</th>
                            <th className="px-4 py-3">Inscription</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--color-border)]">
                          {filteredSubscribers.map((sub) => {
                            const badge =
                              subStatusBadge[sub.status] ||
                              subStatusBadge.active;
                            return (
                              <tr key={sub.id} className="hover:bg-[var(--color-bg-subtle)]/50">
                                <td className="px-4 py-3 font-medium text-[var(--color-text-primary)]">
                                  {sub.email}
                                </td>
                                <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                                  {sub.name || "—"}
                                </td>
                                <td className="px-4 py-3">
                                  <Badge variant={badge.variant}>
                                    {badge.label}
                                  </Badge>
                                </td>
                                <td className="px-4 py-3 text-xs text-[var(--color-text-secondary)]">
                                  {sub.source}
                                </td>
                                <td className="px-4 py-3 text-xs text-[var(--color-text-secondary)]">
                                  {fmtDate(sub.createdAt)}
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <div className="inline-flex items-center gap-1">
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => setDetailSub(sub)}
                                    >
                                      <Eye className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => {
                                        setEditSubTarget(sub);
                                        setEditSubName(sub.name || "");
                                        setEditSubStatus(sub.status);
                                      }}
                                    >
                                      <Edit3 className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => setDeleteSubTarget(sub)}
                                    >
                                      <Trash2 className="h-3.5 w-3.5 text-[var(--color-error)]" />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </Card>

                  {/* Mobile Cards */}
                  <div className="grid gap-3 md:hidden">
                    {filteredSubscribers.map((sub) => {
                      const badge =
                        subStatusBadge[sub.status] || subStatusBadge.active;
                      return (
                        <Card key={sub.id} className="space-y-2.5 p-4">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
                                {sub.email}
                              </p>
                              <p className="text-xs text-[var(--color-text-secondary)]">
                                {sub.name || "Sans nom"} · Source : {sub.source}
                              </p>
                            </div>
                            <Badge variant={badge.variant}>{badge.label}</Badge>
                          </div>
                          <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-2.5">
                            <span className="text-[11px] text-[var(--color-text-muted)]">
                              {fmtDate(sub.createdAt)}
                            </span>
                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setEditSubTarget(sub);
                                  setEditSubName(sub.name || "");
                                  setEditSubStatus(sub.status);
                                }}
                              >
                                Modifier
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setDeleteSubTarget(sub)}
                              >
                                <Trash2 className="h-3.5 w-3.5 text-[var(--color-error)]" />
                              </Button>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* 3. CAMPAIGNS / DRAFTS / SCHEDULED / HISTORY */}
          {(tab === "campaigns" ||
            tab === "drafts" ||
            tab === "scheduled" ||
            tab === "history") && (
            <div className="space-y-4">
              {filteredCampaigns.length === 0 ? (
                <EmptyState
                  icon={<Mail className="h-6 w-6" />}
                  title="Aucune campagne dans cette vue"
                  description="Créez une nouvelle newsletter pour rédiger, prévisualiser et planifier votre prochain envoi."
                  action={
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => setEditingCampaign(null)}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Créer une newsletter
                    </Button>
                  }
                />
              ) : (
                <div className="grid gap-3">
                  {filteredCampaigns.map((c) => {
                    const badge =
                      campaignStatusBadge[c.status] ||
                      campaignStatusBadge.draft;
                    return (
                      <Card
                        key={c.id}
                        className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
                              {c.name}
                            </h3>
                            <Badge variant={badge.variant}>{badge.label}</Badge>
                          </div>
                          <p className="text-xs text-[var(--color-text-secondary)]">
                            Objet : <strong>{c.subject}</strong>
                          </p>
                          <p className="text-[11px] text-[var(--color-text-muted)]">
                            Créée le {fmtDate(c.createdAt)}
                            {c.scheduledAt &&
                              ` · Programmée pour le ${fmtDate(c.scheduledAt)}`}
                            {c.sentAt && ` · Envoyée le ${fmtDate(c.sentAt)}`}
                            {c.totalRecipients > 0 &&
                              ` · ${c.sentCount}/${c.totalRecipients} livré(s)`}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingCampaign(c)}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            {c.status === "sent" ? "Voir" : "Modifier"}
                          </Button>
                          {c.status === "scheduled" && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleCancelSchedule(c)}
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Annuler prog.
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleDuplicateCampaign(c)}
                          >
                            <Copy className="h-3.5 w-3.5" />
                            Dupliquer
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenCampaignDetail(c)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Suivi
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteCampaignTarget(c)}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-[var(--color-error)]" />
                          </Button>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 4. SETTINGS */}
          {tab === "settings" && (
            <div className="grid gap-5 lg:grid-cols-12">
              <Card className="space-y-4 p-5 sm:p-6 lg:col-span-7">
                <h3 className="ds-h4">Identité et conformité des envois</h3>
                <Input
                  label="Nom de la Newsletter"
                  value={settings.newsletterName}
                  onChange={(e) =>
                    setSettings({ ...settings, newsletterName: e.target.value })
                  }
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Nom de l'expéditeur"
                    value={settings.senderName}
                    onChange={(e) =>
                      setSettings({ ...settings, senderName: e.target.value })
                    }
                  />
                  <Input
                    label="E-mail d'expédition"
                    type="email"
                    value={settings.senderEmail}
                    onChange={(e) =>
                      setSettings({ ...settings, senderEmail: e.target.value })
                    }
                  />
                </div>
                <Input
                  label="Adresse de réponse (Reply-To)"
                  type="email"
                  value={settings.replyTo}
                  onChange={(e) =>
                    setSettings({ ...settings, replyTo: e.target.value })
                  }
                />
                <Input
                  label="Informations de contact (pied de page)"
                  value={settings.contactInfo}
                  onChange={(e) =>
                    setSettings({ ...settings, contactInfo: e.target.value })
                  }
                />
                <Textarea
                  label="Mention légale / Pied de page"
                  rows={3}
                  value={settings.footerText}
                  onChange={(e) =>
                    setSettings({ ...settings, footerText: e.target.value })
                  }
                />
                <label className="flex items-center gap-2.5 text-sm text-[var(--color-text-primary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.includeSocialLinks}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        includeSocialLinks: e.target.checked,
                      })
                    }
                  />
                  Inclure mes liens réseaux sociaux dans le pied de page
                </label>

                <div className="pt-2">
                  <Button
                    type="button"
                    variant="primary"
                    loading={savingSettings}
                    onClick={handleSaveSettings}
                  >
                    Enregistrer les paramètres
                  </Button>
                </div>
              </Card>

              <Card className="space-y-4 p-5 sm:p-6 lg:col-span-5">
                <h3 className="ds-h4">Fournisseur d&apos;envoi (SMTP)</h3>
                <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  Les identifiants SMTP sont stockés de façon sécurisée côté
                  serveur dans vos variables d&apos;environnement (`.env`) et
                  ne sont jamais exposés dans le navigateur.
                </p>

                {smtp?.configured ? (
                  <Alert variant="success">
                    Configuration SMTP détectée ({smtp.host}:{smtp.port}).
                  </Alert>
                ) : (
                  <Alert variant="warning">
                    Variables SMTP absentes dans `.env` (`SMTP_HOST`, `SMTP_USER`,
                    `SMTP_PASSWORD`).
                  </Alert>
                )}

                <dl className="space-y-2 text-xs text-[var(--color-text-secondary)]">
                  <div className="flex justify-between">
                    <dt>Hôte :</dt>
                    <dd className="font-medium text-[var(--color-text-primary)]">
                      {smtp?.host || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Port / TLS :</dt>
                    <dd className="font-medium text-[var(--color-text-primary)]">
                      {smtp ? `${smtp.port} (${smtp.secure ? "SSL" : "STARTTLS"})` : "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Compte :</dt>
                    <dd className="font-medium text-[var(--color-text-primary)]">
                      {smtp?.userMasked || "—"}
                    </dd>
                  </div>
                </dl>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  loading={testingSmtp}
                  onClick={handleTestSmtp}
                >
                  <Send className="h-3.5 w-3.5" />
                  Tester la connexion SMTP
                </Button>
              </Card>
            </div>
          )}
        </>
      )}

      {/* Subscriber Detail Modal */}
      <Modal
        open={Boolean(detailSub)}
        onClose={() => setDetailSub(null)}
        title="Détails de l'abonné"
        size="sm"
      >
        {detailSub && (
          <dl className="space-y-2.5 text-xs">
            <div>
              <dt className="text-[var(--color-text-muted)]">E-mail</dt>
              <dd className="font-semibold text-[var(--color-text-primary)]">
                {detailSub.email}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-muted)]">Nom</dt>
              <dd>{detailSub.name || "Non renseigné"}</dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-muted)]">Statut</dt>
              <dd>{detailSub.status}</dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-muted)]">Source</dt>
              <dd>{detailSub.source}</dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-muted)]">Date d&apos;inscription</dt>
              <dd>{fmtDate(detailSub.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-muted)]">Dernière interaction</dt>
              <dd>{fmtDate(detailSub.lastInteractionAt)}</dd>
            </div>
            {detailSub.unsubscribedAt && (
              <div>
                <dt className="text-[var(--color-text-muted)]">Désabonné le</dt>
                <dd>{fmtDate(detailSub.unsubscribedAt)}</dd>
              </div>
            )}
          </dl>
        )}
      </Modal>

      {/* Add Subscriber Modal */}
      <Modal
        open={addSubOpen}
        onClose={() => setAddSubOpen(false)}
        title="Ajouter un abonné manuellement"
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Adresse e-mail *"
            type="email"
            value={newSubEmail}
            onChange={(e) => setNewSubEmail(e.target.value)}
            placeholder="nom@entreprise.com"
          />
          <Input
            label="Nom et prénom (optionnel)"
            value={newSubName}
            onChange={(e) => setNewSubName(e.target.value)}
            placeholder="Ex: Jean Mukendi"
          />
          <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--color-text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              className="mt-0.5"
              checked={newSubConsent}
              onChange={(e) => setNewSubConsent(e.target.checked)}
            />
            Je confirme que cette personne a donné son consentement explicite
            pour recevoir la newsletter.
          </label>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAddSubOpen(false)}
            >
              Annuler
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              loading={savingSub}
              disabled={!newSubEmail.trim() || !newSubConsent}
              onClick={handleAddSubscriber}
            >
              Ajouter
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit Subscriber Modal */}
      <Modal
        open={Boolean(editSubTarget)}
        onClose={() => setEditSubTarget(null)}
        title="Modifier l'abonné"
        size="sm"
      >
        {editSubTarget && (
          <div className="space-y-4">
            <p className="text-xs text-[var(--color-text-secondary)]">
              E-mail : <strong>{editSubTarget.email}</strong>
            </p>
            <Input
              label="Nom et prénom"
              value={editSubName}
              onChange={(e) => setEditSubName(e.target.value)}
            />
            <Select
              label="Statut"
              value={editSubStatus}
              onChange={(e) => setEditSubStatus(e.target.value)}
            >
              <option value="active">Actif</option>
              <option value="unsubscribed">Désabonné</option>
              <option value="pending">En attente</option>
              <option value="invalid">Invalide</option>
            </Select>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditSubTarget(null)}
              >
                Annuler
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                loading={savingSub}
                onClick={handleUpdateSubscriber}
              >
                Enregistrer
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Campaign Delivery Logs Modal */}
      <Modal
        open={Boolean(campaignDetail)}
        onClose={() => setCampaignDetail(null)}
        title={campaignDetail ? `Suivi : ${campaignDetail.campaign.name}` : ""}
        size="lg"
      >
        {campaignDetail && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] p-3 text-xs">
                <p className="text-[var(--color-text-muted)]">Destinataires</p>
                <p className="mt-1 text-lg font-semibold">
                  {campaignDetail.campaign.totalRecipients}
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] p-3 text-xs">
                <p className="text-[var(--color-text-muted)]">Livrés</p>
                <p className="mt-1 text-lg font-semibold text-[var(--color-success)]">
                  {campaignDetail.campaign.sentCount}
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] p-3 text-xs">
                <p className="text-[var(--color-text-muted)]">Échecs / Rebonds</p>
                <p className="mt-1 text-lg font-semibold text-[var(--color-error)]">
                  {campaignDetail.campaign.failedCount}
                </p>
              </div>
            </div>

            {campaignDetail.logs.length === 0 ? (
              <p className="text-xs text-[var(--color-text-secondary)]">
                Aucun journal d&apos;envoi enregistré pour cette campagne.
              </p>
            ) : (
              <div className="max-h-72 overflow-y-auto rounded-[var(--radius-md)] border border-[var(--color-border)]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[var(--color-bg-subtle)] text-[var(--color-text-muted)]">
                    <tr>
                      <th className="px-3 py-2">Destinataire</th>
                      <th className="px-3 py-2">Statut</th>
                      <th className="px-3 py-2">Détail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]">
                    {campaignDetail.logs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-3 py-2 font-medium">{log.email}</td>
                        <td className="px-3 py-2">
                          {log.status === "sent" ? (
                            <span className="inline-flex items-center gap-1 text-[var(--color-success)]">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Envoyé
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[var(--color-error)]">
                              {log.status}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-[var(--color-text-secondary)]">
                          {log.error || fmtDate(log.sentAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(deleteSubTarget)}
        onClose={() => setDeleteSubTarget(null)}
        onConfirm={handleDeleteSubscriber}
        loading={deleting}
        title="Supprimer cet abonné ?"
        description={`L'adresse ${deleteSubTarget?.email} sera définitivement retirée de la liste.`}
        confirmLabel="Supprimer"
      />

      <ConfirmModal
        open={Boolean(deleteCampaignTarget)}
        onClose={() => setDeleteCampaignTarget(null)}
        onConfirm={handleDeleteCampaign}
        loading={deleting}
        title="Supprimer cette campagne ?"
        description={`La campagne "${deleteCampaignTarget?.name}" et son historique seront supprimés.`}
        confirmLabel="Supprimer"
      />
    </div>
  );
}
