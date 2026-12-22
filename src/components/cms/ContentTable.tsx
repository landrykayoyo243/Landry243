"use client";

import { useState } from "react";
import { Copy, Edit3, Eye, Plus, Search, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  ConfirmModal,
  EmptyState,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { ContentStatusBadge } from "./ContentStatusBadge";

export interface ContentTableRow {
  id: number;
  title: string;
  subtitle?: string;
  category: string;
  status: string;
  coverImage?: string | null;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
  previewHref?: string;
}

interface ContentTableProps {
  title: string;
  createLabel: string;
  rows: ContentTableRow[];
  emptyTitle: string;
  emptyDescription: string;
  supportsBulk?: boolean;
  onCreate: () => void;
  onEdit: (id: number) => void;
  onDuplicate?: (id: number) => void;
  onTogglePublish?: (id: number, currentStatus: string) => void;
  onDelete: (id: number) => Promise<void>;
  onBulkAction?: (ids: number[], action: string) => Promise<void>;
}

function formatShortDate(val?: string | Date | null): string {
  if (!val) return "—";
  const d = typeof val === "string" ? new Date(val) : val;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function ContentTable({
  title,
  createLabel,
  rows,
  emptyTitle,
  emptyDescription,
  supportsBulk = false,
  onCreate,
  onEdit,
  onDuplicate,
  onTogglePublish,
  onDelete,
  onBulkAction,
}: ContentTableProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [confirmAction, setConfirmAction] = useState<
    | { type: "delete"; row: ContentTableRow }
    | { type: "duplicate"; row: ContentTableRow }
    | { type: "toggle"; row: ContentTableRow }
    | { type: "bulk"; action: string }
    | null
  >(null);
  const [actionLoading, setActionLoading] = useState(false);

  const filtered = rows.filter((r) => {
    const matchesStatus = statusFilter === "all" || r.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      (r.subtitle && r.subtitle.toLowerCase().includes(q));
    return matchesStatus && matchesQuery;
  });

  function toggleSelect(id: number) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function toggleAll() {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((r) => r.id));
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="ds-h3">{title}</h2>
        <Button
          type="button"
          size="md"
          onClick={onCreate}
          className="w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          {createLabel}
        </Button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher..."
            aria-label="Rechercher dans la liste"
            className="min-h-[42px] w-full rounded-full border border-[var(--color-border)] bg-white py-2 pl-9 pr-4 text-xs text-[var(--color-text-primary)] focus:border-[var(--color-primary)] focus:outline-none sm:min-h-[38px]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filtrer par statut"
            className="min-h-[42px] flex-1 rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-xs font-medium text-[var(--color-text-primary)] focus:border-[var(--color-primary)] focus:outline-none sm:min-h-[38px] sm:flex-none"
          >
            <option value="all">Tous les statuts</option>
            <option value="published">Publiés</option>
            <option value="draft">Brouillons</option>
            <option value="pending">En attente</option>
            <option value="archived">Archivés</option>
          </select>

          {supportsBulk && selectedIds.length > 0 && onBulkAction && (
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setConfirmAction({ type: "bulk", action: "published" })}
              >
                Publier ({selectedIds.length})
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setConfirmAction({ type: "bulk", action: "draft" })}
              >
                Brouillon
              </Button>
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => setConfirmAction({ type: "bulk", action: "delete" })}
              >
                Supprimer
              </Button>
            </div>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          action={
            <Button type="button" size="sm" onClick={onCreate}>
              <Plus className="h-3.5 w-3.5" />
              {createLabel}
            </Button>
          }
        />
      ) : (
        <>
          {/* MOBILE CARDS VIEW (< 768px) */}
          <div className="space-y-3 md:hidden">
            {filtered.map((row) => (
              <Card key={row.id} className="p-4">
                <div className="flex items-start gap-3">
                  {supportsBulk && (
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(row.id)}
                      onChange={() => toggleSelect(row.id)}
                      aria-label={`Sélectionner ${row.title}`}
                      className="mt-1 h-4 w-4 shrink-0 rounded accent-[var(--color-primary)]"
                    />
                  )}

                  {row.coverImage ? (
                    <img
                      src={row.coverImage}
                      alt=""
                      className="h-14 w-20 shrink-0 rounded-[var(--radius-sm)] border border-[var(--color-border)] object-cover"
                    />
                  ) : (
                    <div className="h-14 w-20 shrink-0 rounded-[var(--radius-sm)] border border-dashed border-[var(--color-border)] bg-[var(--color-bg-subtle)]" />
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onTogglePublish &&
                          setConfirmAction({ type: "toggle", row })
                        }
                        className="cursor-pointer"
                      >
                        <ContentStatusBadge status={row.status} />
                      </button>
                      <Badge variant="neutral">{row.category}</Badge>
                    </div>

                    <button
                      type="button"
                      onClick={() => onEdit(row.id)}
                      className="mt-1.5 block w-full text-left text-sm font-semibold leading-snug text-[var(--color-text-primary)] hover:text-[var(--color-primary)] cursor-pointer"
                    >
                      {row.title}
                    </button>

                    <p className="ds-caption mt-1">
                      {row.subtitle ? `${row.subtitle} · ` : ""}
                      {formatShortDate(row.updatedAt || row.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(row.id)}
                    className="flex-1"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Modifier
                  </Button>

                  <div className="flex items-center gap-1">
                    {row.previewHref && (
                      <a
                        href={row.previewHref}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Voir sur le site"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
                      >
                        <Eye className="h-4 w-4" />
                      </a>
                    )}
                    {onDuplicate && (
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({ type: "duplicate", row })
                        }
                        aria-label="Dupliquer"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] cursor-pointer"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setConfirmAction({ type: "delete", row })}
                      aria-label="Supprimer"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-error)] hover:bg-[var(--color-error-soft)] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* TABLET & DESKTOP TABLE VIEW (>= 768px) */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <tr>
                  {supportsBulk && (
                    <TableHead className="w-10">
                      <input
                        type="checkbox"
                        checked={
                          filtered.length > 0 &&
                          selectedIds.length === filtered.length
                        }
                        onChange={toggleAll}
                        aria-label="Tout sélectionner"
                        className="h-4 w-4 rounded accent-[var(--color-primary)]"
                      />
                    </TableHead>
                  )}
                  <TableHead>Contenu</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="hidden lg:table-cell">Modifié</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                {filtered.map((row) => (
                  <TableRow key={row.id}>
                    {supportsBulk && (
                      <TableCell>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(row.id)}
                          onChange={() => toggleSelect(row.id)}
                          aria-label={`Sélectionner ${row.title}`}
                          className="h-4 w-4 rounded accent-[var(--color-primary)]"
                        />
                      </TableCell>
                    )}
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {row.coverImage ? (
                          <img
                            src={row.coverImage}
                            alt=""
                            className="h-10 w-16 shrink-0 rounded-lg border border-[var(--color-border)] object-cover"
                          />
                        ) : (
                          <div className="h-10 w-16 shrink-0 rounded-lg border border-dashed border-[var(--color-border)] bg-[var(--color-bg-subtle)]" />
                        )}
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => onEdit(row.id)}
                            className="block max-w-[240px] truncate text-left font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-primary)] lg:max-w-xs cursor-pointer"
                          >
                            {row.title}
                          </button>
                          {row.subtitle && (
                            <p className="ds-caption truncate">{row.subtitle}</p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs font-medium text-[var(--color-text-secondary)]">
                      {row.category}
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() =>
                          onTogglePublish &&
                          setConfirmAction({ type: "toggle", row })
                        }
                        title="Cliquer pour publier / dépublier"
                        className="cursor-pointer"
                      >
                        <ContentStatusBadge status={row.status} />
                      </button>
                    </TableCell>
                    <TableCell className="hidden text-xs text-[var(--color-text-muted)] lg:table-cell">
                      {formatShortDate(row.updatedAt || row.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        {row.previewHref && (
                          <a
                            href={row.previewHref}
                            target="_blank"
                            rel="noreferrer"
                            title="Voir sur le site"
                            className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-primary)]"
                          >
                            <Eye className="h-4 w-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          title="Modifier"
                          onClick={() => onEdit(row.id)}
                          className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-primary)] cursor-pointer"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        {onDuplicate && (
                          <button
                            type="button"
                            title="Dupliquer"
                            onClick={() =>
                              setConfirmAction({ type: "duplicate", row })
                            }
                            className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-primary)] cursor-pointer"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          title="Supprimer"
                          onClick={() => setConfirmAction({ type: "delete", row })}
                          className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-error-soft)] hover:text-[var(--color-error)] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      <ConfirmModal
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        loading={actionLoading}
        confirmVariant={
          confirmAction?.type === "delete" ||
          (confirmAction?.type === "bulk" && confirmAction.action === "delete")
            ? "danger"
            : "primary"
        }
        confirmLabel={
          confirmAction?.type === "delete"
            ? "Supprimer"
            : confirmAction?.type === "duplicate"
              ? "Dupliquer"
              : "Confirmer"
        }
        title={
          confirmAction?.type === "delete"
            ? "Confirmer la suppression"
            : confirmAction?.type === "duplicate"
              ? "Dupliquer ce contenu ?"
              : confirmAction?.type === "toggle"
                ? "Changer le statut de publication ?"
                : "Confirmer l'action groupée"
        }
        description={
          confirmAction?.type === "delete"
            ? `Voulez-vous vraiment supprimer « ${confirmAction.row.title} » ? Cette action est irréversible.`
            : confirmAction?.type === "duplicate"
              ? `Créer une copie en brouillon de « ${confirmAction.row.title} » ?`
              : confirmAction?.type === "toggle"
                ? `Voulez-vous ${
                    confirmAction.row.status === "published"
                      ? "dépublier"
                      : "publier"
                  } « ${confirmAction.row.title} » ?`
                : confirmAction?.type === "bulk"
                  ? `Appliquer cette action à ${selectedIds.length} élément(s) sélectionné(s) ?`
                  : ""
        }
        onConfirm={async () => {
          if (!confirmAction) return;
          setActionLoading(true);
          try {
            if (confirmAction.type === "delete") {
              await onDelete(confirmAction.row.id);
            } else if (confirmAction.type === "duplicate" && onDuplicate) {
              await onDuplicate(confirmAction.row.id);
            } else if (confirmAction.type === "toggle" && onTogglePublish) {
              await onTogglePublish(
                confirmAction.row.id,
                confirmAction.row.status
              );
            } else if (confirmAction.type === "bulk" && onBulkAction) {
              await onBulkAction(selectedIds, confirmAction.action);
              setSelectedIds([]);
            }
            setConfirmAction(null);
          } finally {
            setActionLoading(false);
          }
        }}
      />
    </div>
  );
}
