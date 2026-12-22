"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Save, Send, SlidersHorizontal, X } from "lucide-react";
import { Alert, Button, Card, ConfirmModal, Input, Select, Textarea } from "@/components/ui";
import { ContentEditor } from "./ContentEditor";
import { CoverImageUploader } from "./CoverImageUploader";
import { PublishControls } from "./PublishControls";
import { SEOSettings } from "./SEOSettings";
import type { ContentType } from "./types";

export interface ContentFormInitial {
  id?: number;
  title?: string;
  slug?: string;
  summary?: string;
  content?: string;
  category?: string;
  tags?: string[];
  coverImage?: string | null;
  coverAlt?: string | null;
  status?: string;
  featured?: boolean;
  published?: boolean;
  publishedAt?: string | Date | null;
  scheduledAt?: string | Date | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  ogImage?: string | null;
  canonicalUrl?: string | null;
  // Project fields
  client?: string;
  year?: string;
  challenge?: string;
  solution?: string;
  impact?: string;
  techStack?: string[];
  liveUrl?: string | null;
  // Service fields
  tag?: string;
  deliverables?: string[];
  benefits?: string[];
  ctaLabel?: string | null;
  ctaHref?: string | null;
  icon?: string;
  sortOrder?: number;
}

interface ContentFormProps {
  type: ContentType;
  initial?: ContentFormInitial | null;
  onCancel: () => void;
  onSaved: (saved: unknown) => void;
}

function toDatetimeLocal(val?: string | Date | null): string {
  if (!val) return "";
  const d = typeof val === "string" ? new Date(val) : val;
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function ContentForm({
  type,
  initial,
  onCancel,
  onSaved,
}: ContentFormProps) {
  const isEditing = Boolean(initial?.id);
  const [recordId, setRecordId] = useState<number | undefined>(initial?.id);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [summary, setSummary] = useState(initial?.summary ?? "");

  // For existing projects without HTML content, pre-populate editor cleanly from legacy fields
  const initialRichContent =
    initial?.content && initial.content.trim().length > 0
      ? initial.content
      : type === "project" &&
          (initial?.challenge || initial?.solution || initial?.impact)
        ? [
            initial.challenge
              ? `<h2>Contexte &amp; Objectifs</h2><p>${initial.challenge}</p>`
              : "",
            initial.solution
              ? `<h2>Architecture &amp; Travail réalisé</h2><p>${initial.solution}</p>`
              : "",
            initial.impact
              ? `<h2>Résultats &amp; Impact</h2><p>${initial.impact}</p>`
              : "",
          ]
            .filter(Boolean)
            .join("")
        : "";

  const [content, setContent] = useState(initialRichContent);
  const [category, setCategory] = useState(
    initial?.category ??
      (type === "article" ? "Réseaux & Sécurité" : "Infrastructures")
  );
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(", "));
  const [coverImage, setCoverImage] = useState(initial?.coverImage ?? "");
  const [coverAlt, setCoverAlt] = useState(initial?.coverAlt ?? "");

  const [status, setStatus] = useState(
    initial?.status ?? (initial?.published === false ? "draft" : "published")
  );
  const [featured, setFeatured] = useState(Boolean(initial?.featured));
  const [publishedAt, setPublishedAt] = useState(
    toDatetimeLocal(initial?.publishedAt)
  );
  const [scheduledAt, setScheduledAt] = useState(
    toDatetimeLocal(initial?.scheduledAt)
  );

  // SEO
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    initial?.seoDescription ?? ""
  );

  // Project metadata
  const [client, setClient] = useState(initial?.client ?? "");
  const [year, setYear] = useState(
    initial?.year ?? new Date().getFullYear().toString()
  );
  const [techStackText, setTechStackText] = useState(
    (initial?.techStack ?? []).join(", ")
  );
  const [liveUrl, setLiveUrl] = useState(initial?.liveUrl ?? "");
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? 0));

  const [saving, setSaving] = useState(false);
  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "unsaved"
  >("idle");
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);
  const dirtyRef = useRef(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawerOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (!recordId) return;
    const timer = setInterval(() => {
      if (dirtyRef.current && title.trim()) {
        void submitSave(status, true);
      }
    }, 25000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordId, title, summary, content, status]);

  function markDirty() {
    dirtyRef.current = true;
    setSaveState("unsaved");
  }

  async function submitSave(nextStatus: string, isAutoSave = false) {
    if (!title.trim()) {
      setError("Le titre est obligatoire.");
      return;
    }

    if (!isAutoSave) setSaving(true);
    setSaveState("saving");
    setError("");

    const endpoint =
      type === "article" ? "/api/admin/articles" : "/api/admin/projects";

    const splitComma = (txt: string) =>
      txt
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

    const payload: Record<string, unknown> = {
      ...(recordId ? { id: recordId } : {}),
      title: title.trim(),
      slug: slug.trim() || undefined,
      content,
      coverImage: coverImage || null,
      coverAlt: coverAlt || null,
      featured,
      status: nextStatus,
      published: nextStatus === "published",
      seoTitle: seoTitle.trim() || null,
      seoDescription: seoDescription.trim() || null,
    };

    if (type === "article") {
      payload.excerpt = summary.trim();
      payload.category = category.trim();
      payload.tags = splitComma(tagsText);
      payload.ogImage = coverImage || null;
      payload.canonicalUrl = slug.trim() ? `/blog/${slug.trim()}` : null;
      if (publishedAt) payload.publishedAt = publishedAt;
      if (scheduledAt) payload.scheduledAt = scheduledAt;
    } else if (type === "project") {
      payload.summary = summary.trim();
      payload.category = category.trim();
      payload.client = client.trim() || "Client confidentiel";
      payload.year = year.trim();
      payload.challenge = summary.trim();
      payload.solution = summary.trim();
      payload.impact = "";
      payload.techStack = splitComma(techStackText);
      payload.liveUrl = liveUrl.trim() || null;
      payload.ogImage = coverImage || null;
      payload.sortOrder = Number(sortOrder) || 0;
    }

    try {
      const res = await fetch(endpoint, {
        method: recordId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Erreur lors de l'enregistrement.");
      }

      const savedRow = data.article || data.project || data.service;
      if (savedRow?.id) setRecordId(savedRow.id);
      if (savedRow?.slug && !slug) setSlug(savedRow.slug);

      dirtyRef.current = false;
      setStatus(nextStatus);
      setSaveState("saved");
      setLastSavedAt(
        new Date().toLocaleTimeString("fr-FR", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );

      if (!isAutoSave) {
        setDrawerOpen(false);
        onSaved(savedRow);
      }
    } catch (err) {
      setSaveState("unsaved");
      setError(err instanceof Error ? err.message : "Erreur réseau.");
    } finally {
      if (!isAutoSave) setSaving(false);
    }
  }

  const labelByType =
    type === "article"
      ? isEditing
        ? "Modifier l'article"
        : "Nouvel article"
      : isEditing
        ? "Modifier le projet"
        : "Nouveau projet";

  const previewHref =
    recordId && slug
      ? type === "article"
        ? `/blog/${slug}`
        : `/projets/${slug}`
      : undefined;

  const sidebarContent = (
    <div className="space-y-5">
      <PublishControls
        status={status}
        featured={featured}
        publishedAt={type === "article" ? publishedAt : undefined}
        scheduledAt={scheduledAt}
        allowSchedule={type === "article"}
        saving={saving}
        previewHref={previewHref}
        onStatusChange={(s) => {
          setStatus(s);
          markDirty();
        }}
        onFeaturedChange={(f) => {
          setFeatured(f);
          markDirty();
        }}
        onPublishedAtChange={
          type === "article"
            ? (v) => {
                setPublishedAt(v);
                markDirty();
              }
            : undefined
        }
        onScheduledAtChange={(v) => {
          setScheduledAt(v);
          markDirty();
        }}
        onSaveDraft={() => void submitSave("draft")}
        onPublish={() => setPublishConfirmOpen(true)}
      />

      <Card className="p-5 space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
          Informations
        </h3>

        <Input
          label="Slug / URL"
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value);
            markDirty();
          }}
          placeholder="genere-automatiquement"
        />

        {type === "article" && (
          <>
            <Input
              label="Catégorie"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                markDirty();
              }}
            />
            <Input
              label="Tags (séparés par virgule)"
              value={tagsText}
              onChange={(e) => {
                setTagsText(e.target.value);
                markDirty();
              }}
              placeholder="réseau, vlan, sécurité"
            />
          </>
        )}

        {type === "project" && (
          <>
            <Select
              label="Catégorie"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                markDirty();
              }}
            >
              <option value="Infrastructures">Infrastructures</option>
              <option value="Cybersécurité">Cybersécurité</option>
              <option value="Ingénierie Web">Ingénierie Web</option>
            </Select>
            <Input
              label="Client"
              value={client}
              onChange={(e) => {
                setClient(e.target.value);
                markDirty();
              }}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Année"
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  markDirty();
                }}
              />
              <Input
                label="Ordre"
                type="number"
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value);
                  markDirty();
                }}
              />
            </div>
            <Input
              label="Technologies (virgule)"
              value={techStackText}
              onChange={(e) => {
                setTechStackText(e.target.value);
                markDirty();
              }}
              placeholder="Next.js, PostgreSQL, WireGuard"
            />
            <Input
              label="Lien du projet (optionnel)"
              value={liveUrl}
              onChange={(e) => {
                setLiveUrl(e.target.value);
                markDirty();
              }}
              placeholder="https://..."
            />
          </>
        )}
      </Card>

      <CoverImageUploader
        value={coverImage}
        altText={coverAlt}
        folder={type === "article" ? "articles" : "projets"}
        onChange={(url, alt) => {
          setCoverImage(url);
          if (typeof alt === "string") setCoverAlt(alt);
          markDirty();
        }}
      />

      <SEOSettings
        seoTitle={seoTitle}
        seoDescription={seoDescription}
        autoOgImage={coverImage}
        autoCanonicalPath={
          slug.trim()
            ? type === "article"
              ? `/blog/${slug.trim()}`
              : `/projets/${slug.trim()}`
            : undefined
        }
        onChange={(patch) => {
          if ("seoTitle" in patch) setSeoTitle(patch.seoTitle ?? "");
          if ("seoDescription" in patch)
            setSeoDescription(patch.seoDescription ?? "");
          markDirty();
        }}
      />
    </div>
  );

  return (
    <div className="min-w-0 space-y-5">
      {/* Top Action Header with mobile Settings Drawer trigger right beside editor */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              if (dirtyRef.current) {
                setLeaveConfirmOpen(true);
                return;
              }
              onCancel();
            }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Retour
          </Button>
          <h2 className="ds-h4 sm:ds-h3">{labelByType}</h2>
        </div>

        {/* Compact Settings Menu button on mobile/tablet (< lg) */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setDrawerOpen(true)}
          className="lg:hidden"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--color-primary)]" />
          Couverture &amp; SEO
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Main Editor Column */}
        <div className="min-w-0 space-y-5 lg:col-span-8">
          <Card className="p-4 sm:p-6 space-y-4">
            <Input
              label="Titre"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                markDirty();
              }}
              placeholder="Saisissez un titre clair et percutant..."
            />

            <Textarea
              label={type === "article" ? "Résumé / Extrait" : "Description courte"}
              required
              rows={2}
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                markDirty();
              }}
              placeholder="Présentation courte affichée dans les listes..."
            />
          </Card>

          <ContentEditor
            value={content}
            onChange={(html) => {
              setContent(html);
              markDirty();
            }}
            placeholder={
              type === "project"
                ? "Rédigez votre étude de cas complète ici (titres, contexte, architecture, résultats, images)..."
                : "Commencez à rédiger votre contenu ici..."
            }
            saveState={saveState}
            lastSavedAt={lastSavedAt}
            folder={type === "article" ? "articles" : "projets"}
          />
        </div>

        {/* Desktop Right Sidebar (>= lg) */}
        <div className="hidden min-w-0 lg:col-span-4 lg:block">
          {sidebarContent}
        </div>
      </div>

      {/* Mobile/Tablet Slide-Over Drawer for Couverture, Publication & SEO */}
      <div
        onClick={() => setDrawerOpen(false)}
        aria-hidden={!drawerOpen}
        className={`fixed inset-0 z-50 bg-[var(--color-secondary)]/45 backdrop-blur-xs transition-opacity duration-200 lg:hidden ${
          drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        aria-label="Paramètres du contenu"
        aria-hidden={!drawerOpen}
        className={`fixed inset-y-0 right-0 z-50 flex w-[90%] max-w-sm flex-col bg-[var(--color-bg-subtle)] shadow-2xl transition-transform duration-300 ease-out lg:hidden ${
          drawerOpen ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-white px-5 py-4">
          <span className="text-sm font-semibold text-[var(--color-text-primary)]">
            Paramètres, couverture &amp; SEO
          </span>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded-full p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-subtle)] cursor-pointer"
            aria-label="Fermer les paramètres"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{sidebarContent}</div>
      </aside>

      {/* Sticky Mobile Action Bar (< lg) */}
      <div className="sticky bottom-0 z-20 -mx-4 flex items-center gap-2.5 border-t border-[var(--color-border)] bg-white/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:hidden">
        <Button
          type="button"
          variant="outline"
          size="md"
          disabled={saving}
          onClick={() => void submitSave("draft")}
          className="flex-1"
        >
          <Save className="h-4 w-4" />
          Brouillon
        </Button>
        <Button
          type="button"
          variant="primary"
          size="md"
          loading={saving}
          onClick={() => setPublishConfirmOpen(true)}
          className="flex-1"
        >
          <Send className="h-4 w-4" />
          Publier
        </Button>
      </div>

      <ConfirmModal
        open={leaveConfirmOpen}
        onClose={() => setLeaveConfirmOpen(false)}
        onConfirm={() => {
          setLeaveConfirmOpen(false);
          onCancel();
        }}
        title="Modifications non enregistrées"
        description="Vous avez des modifications en cours. Voulez-vous quitter sans les enregistrer ?"
        confirmLabel="Quitter sans enregistrer"
        confirmVariant="danger"
      />

      <ConfirmModal
        open={publishConfirmOpen}
        onClose={() => setPublishConfirmOpen(false)}
        onConfirm={async () => {
          setPublishConfirmOpen(false);
          await submitSave(status === "draft" ? "published" : status);
        }}
        loading={saving}
        title="Confirmer la publication"
        description={`Voulez-vous enregistrer et publier « ${title || "ce contenu"} » ?`}
        confirmLabel="Publier maintenant"
        confirmVariant="primary"
      />
    </div>
  );
}
