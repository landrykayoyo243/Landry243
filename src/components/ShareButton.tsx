"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { Button, Toast } from "@/components/ui";

export function ShareButton({
  title,
  summary,
}: {
  title: string;
  summary?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text: summary, url });
        return;
      } catch {
        // Fallback to clipboard copy if user cancelled or unsupported
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setToastOpen(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={handleShare}>
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[var(--color-success)]" />
            Lien copié
          </>
        ) : (
          <>
            <Share2 className="h-3.5 w-3.5" />
            Partager
          </>
        )}
      </Button>
      <Toast
        open={toastOpen}
        message="Lien de l'article copié dans le presse-papiers."
        variant="success"
        onClose={() => setToastOpen(false)}
      />
    </>
  );
}
