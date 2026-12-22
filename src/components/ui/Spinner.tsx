import { Loader2 } from "lucide-react";

export function Spinner({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <Loader2
      className={`animate-spin text-zinc-400 ${className}`.trim()}
      aria-label="Chargement..."
    />
  );
}

export function LoadingBlock({ label = "Chargement en cours..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-zinc-200/70 bg-white py-14 text-center">
      <Spinner className="h-6 w-6" />
      <p className="text-xs font-medium text-zinc-500">{label}</p>
    </div>
  );
}
