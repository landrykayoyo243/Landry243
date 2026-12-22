"use client";

import { useState } from "react";
import { ImagePlus, Trash2, Upload } from "lucide-react";
import { Alert, Button, Card, Input } from "@/components/ui";
import { optimizeImageBeforeUpload } from "@/lib/image-compress";
import { MediaPicker } from "./MediaPicker";

interface CoverImageUploaderProps {
  value: string;
  altText: string;
  onChange: (url: string, altText?: string) => void;
  folder?: string;
}

export function CoverImageUploader({
  value,
  altText,
  onChange,
  folder = "general",
}: CoverImageUploaderProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleDirectUpload(file: File) {
    setUploading(true);
    setError("");
    try {
      const optimized = await optimizeImageBeforeUpload(file);
      const fd = new FormData();
      fd.append("file", optimized);
      fd.append("folder", folder);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Erreur d'importation.");
      }
      onChange(data.media.url, altText || data.media.altText);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur d'importation.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
          Image de couverture
        </h3>
        {value && (
          <button
            type="button"
            onClick={() => onChange("", "")}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-error)] hover:underline cursor-pointer"
          >
            <Trash2 className="h-3 w-3" />
            Retirer
          </button>
        )}
      </div>

      {value ? (
        <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)]">
          <img
            src={value}
            alt={altText || "Couverture"}
            className="aspect-[16/9] w-full object-cover"
          />
        </div>
      ) : (
        <div className="flex aspect-[16/9] flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)]/60 p-4 text-center">
          <ImagePlus className="mb-2 h-6 w-6 text-[var(--color-text-muted)]" />
          <p className="ds-caption">Aucune couverture sélectionnée</p>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}

      <div className="grid grid-cols-2 gap-2">
        <label className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--color-border-strong)] bg-white px-3 text-xs font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-subtle)]">
          <Upload className="h-3.5 w-3.5" />
          <span>{uploading ? "Import..." : "Importer"}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleDirectUpload(f);
              e.target.value = "";
            }}
          />
        </label>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setPickerOpen(true)}
        >
          <ImagePlus className="h-3.5 w-3.5" />
          Bibliothèque
        </Button>
      </div>

      <Input
        label="Texte alternatif (Alt)"
        value={altText}
        onChange={(e) => onChange(value, e.target.value)}
        placeholder="Description de l'image pour le SEO..."
      />

      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        defaultFolder={folder}
        onSelect={(asset) => onChange(asset.url, altText || asset.altText)}
      />
    </Card>
  );
}
