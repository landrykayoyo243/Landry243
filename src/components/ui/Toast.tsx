"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export type ToastVariant = "info" | "success" | "error";

interface ToastProps {
  open: boolean;
  message: string;
  variant?: ToastVariant;
  onClose: () => void;
  durationMs?: number;
}

export function Toast({
  open,
  message,
  variant = "info",
  onClose,
  durationMs = 4000,
}: ToastProps) {
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(onClose, durationMs);
    return () => clearTimeout(t);
  }, [open, durationMs, onClose]);

  if (!open) return null;

  const Icon =
    variant === "success"
      ? CheckCircle2
      : variant === "error"
        ? AlertCircle
        : Info;

  const accentClass =
    variant === "success"
      ? "text-emerald-400"
      : variant === "error"
        ? "text-red-400"
        : "text-blue-400";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-full border border-white/10 bg-[var(--color-secondary)] px-4 py-3 text-xs font-medium text-white shadow-[var(--shadow-md)]"
    >
      <Icon className={`h-4 w-4 shrink-0 ${accentClass}`} aria-hidden />
      <span className="flex-1">{message}</span>
      <button
        type="button"
        onClick={onClose}
        className="rounded-full p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        aria-label="Fermer la notification"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
