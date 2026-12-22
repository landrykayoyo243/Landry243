import { Badge, type BadgeVariant } from "@/components/ui";

const STATUS_CONFIG: Record<string, { label: string; variant: BadgeVariant }> = {
  published: { label: "Publié", variant: "success" },
  draft: { label: "Brouillon", variant: "neutral" },
  pending: { label: "En attente", variant: "warning" },
  archived: { label: "Archivé", variant: "dark" },
  new: { label: "Nouveau", variant: "accent" },
  read: { label: "Lu", variant: "neutral" },
  replied: { label: "Répondu", variant: "success" },
};

export function ContentStatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? { label: status, variant: "neutral" };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
