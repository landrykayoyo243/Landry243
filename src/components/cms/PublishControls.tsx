"use client";

import { Calendar, Eye, Save, Send } from "lucide-react";
import { Button, Card, Input, Select } from "@/components/ui";
import { ContentStatusBadge } from "./ContentStatusBadge";

interface PublishControlsProps {
  status: string;
  featured: boolean;
  publishedAt?: string;
  scheduledAt?: string;
  allowSchedule?: boolean;
  saving: boolean;
  previewHref?: string;
  onStatusChange: (status: string) => void;
  onFeaturedChange: (featured: boolean) => void;
  onPublishedAtChange?: (val: string) => void;
  onScheduledAtChange?: (val: string) => void;
  onSaveDraft: () => void;
  onPublish: () => void;
}

export function PublishControls({
  status,
  featured,
  publishedAt = "",
  scheduledAt = "",
  allowSchedule = false,
  saving,
  previewHref,
  onStatusChange,
  onFeaturedChange,
  onPublishedAtChange,
  onScheduledAtChange,
  onSaveDraft,
  onPublish,
}: PublishControlsProps) {
  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
          Publication
        </h3>
        <ContentStatusBadge status={status} />
      </div>

      <Select
        label="Statut"
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
      >
        <option value="draft">Brouillon</option>
        <option value="pending">En attente de publication</option>
        <option value="published">Publié</option>
        <option value="archived">Archivé</option>
      </Select>

      {onPublishedAtChange && (
        <Input
          label="Date de publication"
          type="datetime-local"
          value={publishedAt}
          onChange={(e) => onPublishedAtChange(e.target.value)}
        />
      )}

      {allowSchedule && onScheduledAtChange && (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-primary)]">
            <Calendar className="h-3.5 w-3.5 text-[var(--color-primary)]" />
            <span>Programmer (optionnel)</span>
          </div>
          <input
            type="datetime-local"
            value={scheduledAt}
            onChange={(e) => onScheduledAtChange(e.target.value)}
            className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white px-3 py-2 text-xs focus:border-[var(--color-primary)] focus:outline-none"
          />
        </div>
      )}

      <label className="flex items-center gap-2.5 pt-1 text-xs font-medium text-[var(--color-text-primary)] cursor-pointer">
        <input
          type="checkbox"
          checked={featured}
          onChange={(e) => onFeaturedChange(e.target.checked)}
          className="h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-primary)]"
        />
        <span>Mettre en avant sur le site</span>
      </label>

      <div className="flex flex-col gap-2 border-t border-[var(--color-border)] pt-4">
        <Button
          type="button"
          variant="primary"
          size="md"
          loading={saving}
          onClick={onPublish}
          className="w-full"
        >
          <Send className="h-3.5 w-3.5" />
          Publier / Mettre à jour
        </Button>

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={onSaveDraft}
          >
            <Save className="h-3.5 w-3.5" />
            Brouillon
          </Button>
          {previewHref ? (
            <a
              href={previewHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-[var(--color-border-strong)] bg-white px-3 text-xs font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-subtle)]"
            >
              <Eye className="h-3.5 w-3.5" />
              Voir
            </a>
          ) : (
            <span className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-3 text-xs font-medium text-[var(--color-text-muted)]">
              <Eye className="h-3.5 w-3.5" />
              Aperçu
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
