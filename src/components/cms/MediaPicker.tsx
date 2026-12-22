"use client";

import { useEffect, useState } from "react";
import { ImagePlus, Search, Upload, X } from "lucide-react";
import { Alert, Button, EmptyState, Spinner } from "@/components/ui";
import { optimizeImageBeforeUpload } from "@/lib/image-compress";
import type { MediaAssetRow } from "./types";

interface MediaPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAssetRow) => void;
  defaultFolder?: string;
}

export function MediaPicker({
  open,
  onClose,
  onSelect,
  defaultFolder = "general",
}: MediaPickerProps) {
  const [assets, setAssets] = useState<MediaAssetRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError("");
    fetch("/api/admin/media")
      .then((r) => r.json())
      .then((d) => setAssets(d.media || []))
      .catch(() => setError("Impossible de charger la bibliothèque média."))
      .finally(() => setLoading(false));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  async function handleUpload(file: File) {
    setUploading(true);
    setError("");
    try {
      const optimized = await optimizeImageBeforeUpload(file);
      const fd = new FormData();
      fd.append("file", optimized);
      fd.append("folder", defaultFolder);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Échec de l'importation.");
      }
      setAssets((prev) => [data.media, ...prev]);
      onSelect(data.media);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur d'importation.");
    } finally {
      setUploading(false);
    }
  }

  if (!open) return null;

  const filtered = assets.filter((a) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      a.filename.toLowerCase().includes(q) ||
      a.altText.toLowerCase().includes(q) ||
      a.folder.toLowerCase().includes(q)
    );
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-secondary)]/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Bibliothèque média"
      onClick={onClose}
    >
      <div
        className="flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white shadow-[var(--shadow-md)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] px-6 py-4">
          <div>
            <h2 className="ds-h4">Bibliothèque média</h2>
            <p className="ds-caption">
              Sélectionnez une image existante ou importez un nouveau fichier.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-[var(--color-primary)] px-4 text-xs font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? "Import..." : "Importer une image"}</span>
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
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)] cursor-pointer"
              aria-label="Fermer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)]/50 px-6 py-3">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher par nom, alt ou dossier..."
              className="w-full rounded-full border border-[var(--color-border)] bg-white py-2 pl-9 pr-4 text-xs focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <Alert variant="error" className="mb-4">
              {error}
            </Alert>
          )}

          {loading ? (
            <div className="flex justify-center py-16">
              <Spinner className="h-6 w-6" />
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<ImagePlus className="h-5 w-5" />}
              title="Aucun média trouvé"
              description="Importez une image depuis votre ordinateur pour l'utiliser ici."
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {filtered.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onSelect(asset);
                    onClose();
                  }}
                  className="group overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white text-left transition-all hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-sm)] cursor-pointer"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[var(--color-bg-subtle)]">
                    <img
                      src={asset.url}
                      alt={asset.altText || asset.filename}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-medium text-[var(--color-text-primary)]">
                      {asset.filename}
                    </p>
                    <p className="ds-caption truncate">
                      {asset.folder}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-[var(--color-border)] px-6 py-3">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Fermer
          </Button>
        </div>
      </div>
    </div>
  );
}
