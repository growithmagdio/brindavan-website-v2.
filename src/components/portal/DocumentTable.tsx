"use client";

import { useState } from "react";
import { Icon } from "@/components/dashboard/icons";
import { Alert, Card, EmptyState, buttonSizes, buttonStyles, fieldLabelStyles, inputStyles } from "@/components/dashboard/ui";
import { DOCUMENT_CATEGORY_LABELS, formatBytes, formatDocumentCategory, type DocumentListItem } from "@/lib/portal";

const STATUS_LABELS: Record<string, string> = {
  uploaded: "Received",
  reviewed: "Reviewed",
  archived: "Archived",
};

const addedDate = new Intl.DateTimeFormat("en-SG", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Singapore" });

export function formatAddedDate(value: string) {
  return addedDate.format(new Date(value));
}

/** Small file-type chip; colour is decorative, the extension text carries the meaning. */
export function FileBadge({ mimeType }: { mimeType: string | null }) {
  const type = !mimeType
    ? "FILE"
    : mimeType.includes("pdf")
      ? "PDF"
      : mimeType.includes("spreadsheet")
        ? "XLS"
        : mimeType.includes("word")
          ? "DOC"
          : mimeType.startsWith("image/")
            ? "IMG"
            : "FILE";
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-surface-2 font-sans text-[9px] font-bold tracking-[0.06em] text-fg-muted">
      {type}
    </span>
  );
}

type DocumentTableProps = {
  canDelete: boolean;
  documents: DocumentListItem[];
  onDelete: (documentId: string) => void;
};

export function DocumentTable({ canDelete, documents, onDelete }: DocumentTableProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | keyof typeof DOCUMENT_CATEGORY_LABELS>("all");
  const [yearFilter, setYearFilter] = useState<"all" | string>("all");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const yearOptions = Array.from(new Set(documents.map((document) => String(document.year)))).sort().reverse();

  const filteredDocuments = documents.filter((document) => {
    if (categoryFilter !== "all" && document.category !== categoryFilter) {
      return false;
    }

    if (yearFilter !== "all" && String(document.year) !== yearFilter) {
      return false;
    }

    if (!search.trim()) {
      return true;
    }

    return document.originalFilename.toLowerCase().includes(search.trim().toLowerCase());
  });

  async function deleteDocument(documentId: string) {
    if (!canDelete || deletingId) {
      return;
    }

    const confirmed = window.confirm("Delete this document from the secure portal library?");
    if (!confirmed) {
      return;
    }

    setDeletingId(documentId);
    setDeleteError(null);

    try {
      const response = await fetch(`/api/documents/delete/${documentId}`, {
        method: "DELETE",
      });
      const body = (await response.json().catch(() => null)) as { success?: boolean; error?: string } | null;

      if (!response.ok || !body?.success) {
        throw new Error(body?.error || "Delete failed.");
      }

      onDelete(documentId);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Delete failed.");
    } finally {
      setDeletingId(null);
    }
  }

  const hasFilters = Boolean(search.trim()) || categoryFilter !== "all" || yearFilter !== "all";

  return (
    <Card
      title="Document library"
      description="Search, filter and download everything you've shared with Brindavan."
      action={
        <span className="font-sans text-sm tabular-nums text-fg-subtle">
          {hasFilters ? `${filteredDocuments.length} of ${documents.length}` : `${documents.length} files`}
        </span>
      }
    >
      <div className="grid gap-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.7fr)]">
        <label className="block">
          <span className={fieldLabelStyles}>Search</span>
          <span className="relative block">
            <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className={`${inputStyles} pl-9`}
              placeholder="Search by filename"
            />
          </span>
        </label>

        <label className="block">
          <span className={fieldLabelStyles}>Category</span>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value as "all" | keyof typeof DOCUMENT_CATEGORY_LABELS)}
            className={inputStyles}
          >
            <option value="all">All categories</option>
            {Object.entries(DOCUMENT_CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className={fieldLabelStyles}>Year</span>
          <select value={yearFilter} onChange={(event) => setYearFilter(event.target.value)} className={inputStyles}>
            <option value="all">All years</option>
            {yearOptions.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </label>
      </div>

      {deleteError ? (
        <div className="mt-4">
          <Alert tone="danger">{deleteError}</Alert>
        </div>
      ) : null}

      {filteredDocuments.length === 0 ? (
        <div className="mt-5">
          <EmptyState icon={documents.length === 0 ? "upload" : "search"} title={documents.length === 0 ? "No documents yet" : "No matches"}>
            {documents.length === 0 ? "Upload your first document above and it will appear here." : "Try a different filename, category or year."}
          </EmptyState>
        </div>
      ) : (
        <div className="mt-5 overflow-hidden rounded-xl border border-line">
          <div className="hidden grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,0.9fr)_auto] gap-4 bg-surface-2 px-4 py-2.5 font-sans text-2xs font-semibold uppercase tracking-[0.12em] text-fg-subtle md:grid">
            <span>Name</span>
            <span>Category</span>
            <span>Added</span>
            <span className="w-[7.5rem] text-right">Actions</span>
          </div>

          <ul className="divide-y divide-line">
            {filteredDocuments.map((document) => (
              <li
                key={document.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3.5 transition-colors hover:bg-surface-2/70 md:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,0.9fr)_auto]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <FileBadge mimeType={document.mimeType} />
                  <div className="min-w-0">
                    <p className="truncate font-sans text-sm font-semibold text-fg">{document.originalFilename}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 font-sans text-xs text-fg-subtle">
                      {formatBytes(document.fileSize)}
                      <span aria-hidden>·</span>
                      <span className={document.status === "reviewed" ? "font-medium text-success" : ""}>{STATUS_LABELS[document.status] ?? document.status}</span>
                    </p>
                  </div>
                </div>
                <p className="hidden font-sans text-sm text-fg-muted md:block">{formatDocumentCategory(document.category)}</p>
                <p className="hidden whitespace-nowrap font-sans text-sm tabular-nums text-fg-muted md:block">{formatAddedDate(document.createdAt)}</p>
                <div className="row-span-1 flex w-[7.5rem] items-center justify-end gap-1.5">
                  <a
                    href={`/api/documents/download/${document.id}`}
                    className={`${buttonStyles.secondary} ${buttonSizes.sm}`}
                  >
                    <Icon name="download" size={14} />
                    Download
                  </a>
                  {canDelete ? (
                    <button
                      type="button"
                      onClick={() => deleteDocument(document.id)}
                      disabled={deletingId === document.id}
                      className={`${buttonStyles.danger} ${buttonSizes.icon} h-8 w-8`}
                      aria-label={`Delete ${document.originalFilename}`}
                      title="Delete"
                    >
                      {deletingId === document.id ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-danger/30 border-t-danger" /> : <Icon name="trash" size={15} />}
                    </button>
                  ) : null}
                </div>
                <p className="col-span-2 font-sans text-xs text-fg-subtle md:hidden">
                  {formatDocumentCategory(document.category)} · {formatAddedDate(document.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
