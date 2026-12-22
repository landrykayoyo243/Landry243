"use client";

import { useState } from "react";
import { ChevronDown, Globe } from "lucide-react";
import { Card, Input, Textarea } from "@/components/ui";

interface SEOSettingsProps {
  seoTitle: string;
  seoDescription: string;
  autoOgImage?: string;
  autoCanonicalPath?: string;
  onChange: (patch: {
    seoTitle?: string;
    seoDescription?: string;
  }) => void;
}

export function SEOSettings({
  seoTitle,
  seoDescription,
  autoOgImage,
  autoCanonicalPath,
  onChange,
}: SEOSettingsProps) {
  const [open, setOpen] = useState(false);

  return (
    <Card className="p-5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-left cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
          <Globe className="h-3.5 w-3.5 text-[var(--color-primary)]" />
          Référencement SEO
        </span>
        <ChevronDown
          className={`h-4 w-4 text-[var(--color-text-muted)] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="mt-4 space-y-3.5 border-t border-[var(--color-border)] pt-4">
          <Input
            label="Titre SEO"
            value={seoTitle}
            onChange={(e) => onChange({ seoTitle: e.target.value })}
            placeholder="Titre affiché sur Google (optionnel)"
          />
          <Textarea
            label="Description SEO"
            rows={3}
            value={seoDescription}
            onChange={(e) => onChange({ seoDescription: e.target.value })}
            placeholder="Description affichée dans les résultats (optionnel)"
          />
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/60 p-3 text-[11px] text-[var(--color-text-secondary)] space-y-1">
            <p className="truncate">
              <strong className="font-medium text-[var(--color-text-primary)]">
                Image de partage :
              </strong>{" "}
              {autoOgImage ? "Image de couverture (auto)" : "Couverture par défaut (auto)"}
            </p>
            {autoCanonicalPath && (
              <p className="truncate">
                <strong className="font-medium text-[var(--color-text-primary)]">
                  Lien canonique :
                </strong>{" "}
                {autoCanonicalPath}
              </p>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
