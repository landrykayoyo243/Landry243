"use client";

import { useState } from "react";
import { Check, Copy, ImagePlus, Search, Trash2, Upload } from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  ConfirmModal,
  EmptyState,
  Input,
  Modal,
} from "@/components/ui";
import { optimizeImageBeforeUpload } from "@/lib/image-compress";
import type { MediaAssetRow } from "./types";

interface MediaLibraryViewProps {
  initialMedia: MediaAssetRow[];
  onNotify: (variant: "success" | "error", msg: string) => void;
}

export function MediaLibraryView({
  initialMedia,
  onNotify,
}: MediaLibraryViewProps) {
  const [assets, setAssets] = useState<MediaAssetRow[]>(initialMedia);
  const [query, setQuery] = useState("");
  const [folderFilter, setFolderFilter] = useState("all");
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const [editing, setEditing] = useState<MediaAssetRow | null>(null);
  const [editAlt, setEditAlt] = useState("");
  const [editCaption, setEditCaption] = useState("");
  const [savingMeta, setSavingMeta] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<MediaAssetRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [refError, setRefError] = useState("");

  const folders = ["all", ...Array.from(new Set(assets.map((a) => a.folder)))];

  const filtered = assets.filter((a) => {
    const matchesFolder = folderFilter === "all" || a.folder === folderFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      a.filename.toLowerCase().includes(q) ||
      a.altText.toLowerCase().includes(q);
    return matchesFolder && matchesQuery;
  });

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const optimized = await optimizeImageBeforeUpload(file);
      const fd = new FormData();
      fd.append("file", optimized);
      fd.append("folder", folderFilter === "all" ? "general" : folderFilter);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Erreur d'importation.");
      }
      setAssets((prev) => [data.media, ...prev]);
      onNotify("success", "Image importée dans la bibliothèque.");
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Erreur d'importation."
      );
    } finally {
      setUploading(false);
    }
  }

  async function saveMeta() {
    if (!editing) return;
    setSavingMeta(true);
    try {
      const res = await fetch("/api/admin/media", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          altText: editAlt,
          caption: editCaption,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error();
      setAssets((prev) =>
        prev.map((a) => (a.id === editing.id ? data.media : a))
      );
      setEditing(null);
      onNotify("success", "Informations du média mises à jour.");
    } catch {
      onNotify("error", "Impossible de mettre à jour ce média.");
    } finally {
      setSavingMeta(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setRefError("");
    try {
      const res = await fetch(`/api/admin/media?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 409) {
        setRefError(data.error || "Ce fichier est encore utilisé.");
        return;
      }
      if (!res.ok) throw new Error();
      setAssets((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      setDeleteTarget(null);
      onNotify("success", "Fichier supprimé.");
    } catch {
      onNotify("error", "Impossible de supprimer ce fichier.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="ds-h3">Bibliothèque média</h2>
          <p className="ds-caption">
            {assets.length} fichier{assets.length > 1 ? "s" : ""} disponible
            {assets.length > 1 ? "s" : ""} pour vos articles, projets et services.
          </p>
        </div>

        <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-medium text-white shadow-[var(--shadow-primary)] transition-colors hover:bg-[var(--color-primary-hover)]">
          <Upload className="h-4 w-4" />
          <span>{uploading ? "Importation..." : "Importer une image"}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUpload(f);
              e.target.value = "";
            }}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un fichier..."
            className="w-full rounded-full border border-[var(--color-border)] bg-white py-2 pl-9 pr-4 text-xs focus:border-[var(--color-primary)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {folders.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFolderFilter(f)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                folderFilter === f
                  ? "bg-[var(--color-secondary)] text-white"
                  : "border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              {f === "all" ? "Tout" : f}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ImagePlus className="h-5 w-5" />}
          title="Aucun média trouvé"
          description="Importez une image pour commencer à enrichir votre bibliothèque."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((asset) => (
            <Card key={asset.id} className="overflow-hidden p-0!">
              <button
                type="button"
                onClick={() => {
                  setEditing(asset);
                  setEditAlt(asset.altText || "");
                  setEditCaption(asset.caption || "");
                }}
                className="block w-full aspect-[16/10] overflow-hidden bg-[var(--color-bg-subtle)] cursor-pointer"
              >
                <img
                  src={asset.url}
                  alt={asset.altText || asset.filename}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                />
              </button>

              <div className="p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-semibold text-[var(--color-text-primary)]">
                    {asset.filename}
                  </p>
                  <Badge variant="neutral">{asset.folder}</Badge>
                </div>

                <p className="ds-caption truncate">
                  {asset.altText || "Aucun texte alternatif"}
                </p>

                <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-2.5">
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(asset.url);
                      setCopiedId(asset.id);
                      setTimeout(() => setCopiedId(null), 2000);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-primary)] hover:underline cursor-pointer"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--color-success)]" />
                        Copié
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copier URL
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRefError("");
                      setDeleteTarget(asset);
                    }}
                    className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-error-soft)] hover:text-[var(--color-error)] cursor-pointer"
                    aria-label="Supprimer ce fichier"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Metadata Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Modifier le média"
        description={editing?.filename}
      >
        <div className="space-y-4">
          <Input
            label="Texte alternatif (Alt)"
            value={editAlt}
            onChange={(e) => setEditAlt(e.target.value)}
            placeholder="Description de l'image"
          />
          <Input
            label="Légende"
            value={editCaption}
            onChange={(e) => setEditCaption(e.target.value)}
            placeholder="Légende optionnelle"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditing(null)}
            >
              Annuler
            </Button>
            <Button
              type="button"
              size="sm"
              loading={savingMeta}
              onClick={saveMeta}
            >
              Enregistrer
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Supprimer ce fichier ?"
        description={
          deleteTarget
            ? `Voulez-vous supprimer « ${deleteTarget.filename} » de la bibliothèque ?`
            : ""
        }
      >
        <div className="space-y-4">
          {refError && <Alert variant="error">{refError}</Alert>}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDeleteTarget(null)}
            >
              Annuler
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              loading={deleting}
              onClick={handleDelete}
            >
              Supprimer
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
