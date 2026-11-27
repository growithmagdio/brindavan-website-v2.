"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  DOCUMENT_CATEGORY_LABELS,
  formatDocumentCategory,
  type AdminDocumentListItem,
  type PendingDocumentRequestItem,
} from "@/lib/portal";
import type { ClientDetailMetrics } from "@/lib/portal-metrics-types";
import { formatOneDecimal, formatStorage } from "@/components/charts/format";
import { Icon } from "@/components/dashboard/icons";
import { StatTile } from "@/components/dashboard/StatTile";
import { Alert, Badge, EmptyState, Enter, PageHeader, buttonSizes, buttonStyles, fieldLabelStyles, inputStyles } from "@/components/dashboard/ui";
import { RequestList } from "@/components/dashboard/widgets";
import { FileBadge, formatAddedDate } from "@/components/portal/DocumentTable";

type AdminClientDetailShellProps = {
  clientId: string;
  clientName: string;
  contactEmail: string;
  documents: AdminDocumentListItem[];
  metrics: ClientDetailMetrics | null;
  pendingRequests: PendingDocumentRequestItem[];
};

export function AdminClientDetailShell({
  clientId,
  clientName,
  contactEmail,
  documents: initialDocuments,
  metrics,
  pendingRequests: initialPendingRequests,
}: AdminClientDetailShellProps) {
  const router = useRouter();
  const [documents, setDocuments] = useState(initialDocuments);
  const [pendingRequests, setPendingRequests] = useState(initialPendingRequests);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | keyof typeof DOCUMENT_CATEGORY_LABELS>("all");
  const [yearFilter, setYearFilter] = useState<"all" | string>("all");
  const [requestCategory, setRequestCategory] = useState<keyof typeof DOCUMENT_CATEGORY_LABELS>("bank_statements");
  const [requestDueDate, setRequestDueDate] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const [requestError, setRequestError] = useState<string | null>(null);
  const [requestSuccess, setRequestSuccess] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setDocuments(initialDocuments);
  }, [initialDocuments]);

  useEffect(() => {
    setPendingRequests(initialPendingRequests);
  }, [initialPendingRequests]);

  const yearOptions = useMemo(() => Array.from(new Set(documents.map((document) => String(document.year)))).sort().reverse(), [documents]);
  const searchTerm = search.trim().toLowerCase();

  const filteredDocuments = documents.filter((document) => {
    if (categoryFilter !== "all" && document.category !== categoryFilter) {
      return false;
    }

    if (yearFilter !== "all" && String(document.year) !== yearFilter) {
      return false;
    }

    if (!searchTerm) {
      return true;
    }

    return document.originalFilename.toLowerCase().includes(searchTerm);
  });

  async function deletePortalDocument(documentId: string) {
    if (deletingId) {
      return;
    }

    const confirmed = window.confirm("Delete this document from the portal storage library?");
    if (!confirmed) {
      return;
    }

    setDeletingId(documentId);
    setDeleteError(null);

    try {
      const response = await fetch(`/api/documents/delete/${documentId}`, {
        method: "DELETE",
      });
      const body = (await response.json().catch(() => null)) as { error?: string; success?: boolean } | null;

      if (!response.ok || !body?.success) {
        throw new Error(body?.error || "Delete failed.");
      }

      setDocuments((currentDocuments) => currentDocuments.filter((document) => document.id !== documentId));
      startTransition(() => {
        router.refresh();
      });
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Delete failed.");
    } finally {
      setDeletingId(null);
    }
  }

  async function submitDocumentRequest() {
    setRequestError(null);
    setRequestSuccess(null);

    try {
      const response = await fetch("/api/documents/request", {
        body: JSON.stringify({
          category: requestCategory,
          clientId,
          dueDate: requestDueDate || null,
          message: requestMessage || null,
        }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });
      const body = (await response.json().catch(() => null)) as { error?: string; success?: boolean } | null;

      if (!response.ok || !body?.success) {
        throw new Error(body?.error || "Request failed.");
      }

      setRequestDueDate("");
      setRequestMessage("");
      setRequestSuccess("Document request created and client notification sent.");
      startTransition(() => {
        router.refresh();
      });
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : "Request failed.");
    }
  }

  const months = metrics?.uploadsByMonth ?? [];

  return (
    <div className="space-y-6">
      <Enter>
        <PageHeader
          eyebrow="Client workspace"
          title={clientName}
          description={
            <>
              Contact email: <a href={`mailto:${contactEmail}`} className="font-medium text-fg underline-offset-2 hover:underline">{contactEmail}</a>
            </>
          }
          actions={
            <>
              <Link href="/portal/admin#clients" className={`${buttonStyles.secondary} ${buttonSizes.md}`}>
                <Icon name="chevronLeft" size={16} />
                Back to all clients
              </Link>
              <button
                type="button"
                onClick={() => {
                  startTransition(() => {
                    router.refresh();
                  });
                }}
                className={`${buttonStyles.primary} ${buttonSizes.md}`}
              >
                <Icon name="refresh" size={16} className={isPending ? "animate-spin" : ""} />
                {isPending ? "Refreshing..." : "Refresh client"}
              </button>
            </>
          }
        />
      </Enter>

      {metrics ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Enter delay={60}>
            <StatTile
              label="Files on record"
              icon="documents"
              value={metrics.totals.documents}
              footnote={`${formatStorage(metrics.totals.storageBytes)} stored`}
              trend={months.map((month) => month.value)}
              trendLabel="Monthly uploads for this client, last 12 months"
            />
          </Enter>
          <Enter delay={120}>
            <StatTile
              label="Uploaded this month"
              icon="upload"
              value={metrics.totals.uploadedThisMonth}
              delta={{ value: metrics.totals.uploadedThisMonth - metrics.totals.uploadedLastMonth, period: `vs ${months[months.length - 2]?.label ?? "last month"}`, upIsGood: true }}
            />
          </Enter>
          <Enter delay={180}>
            <StatTile
              label="Open requests"
              icon="requests"
              value={metrics.requests.open + metrics.requests.overdue}
              footnote={metrics.requests.overdue > 0 ? <span className="font-medium text-danger">{metrics.requests.overdue} overdue</span> : "None overdue"}
            />
          </Enter>
          <Enter delay={240}>
            <StatTile
              label="Avg. turnaround"
              icon="clock"
              value={metrics.requests.avgTurnaroundDays}
              format={formatOneDecimal}
              suffix="days"
              footnote={metrics.requests.avgTurnaroundDays === null ? "No fulfilled requests yet" : "Request → upload"}
            />
          </Enter>
        </div>
      ) : null}

      <section
        data-testid="client-detail-workspace"
        className="grid gap-6 xl:h-[var(--portal-workspace-height)] xl:min-h-0 xl:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-elev-1 sm:p-6 xl:flex xl:min-h-0 xl:flex-col">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-sans text-[15px] font-semibold tracking-[-0.01em] text-fg">Client files</h3>
              <p className="mt-1 font-sans text-sm leading-6 text-fg-muted">Search, filter and download directly from the portal.</p>
            </div>
            <span className="font-sans text-sm tabular-nums text-fg-subtle">
              {filteredDocuments.length} of {documents.length}
            </span>
          </div>

          <div className="mt-4 grid w-full gap-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.7fr)]">
            <label className="block">
              <span className={fieldLabelStyles}>Search</span>
              <span className="relative block">
                <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle" />
                <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Filename" className={`${inputStyles} pl-9`} />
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
              <EmptyState icon="search" title="No documents match the current filters" />
            </div>
          ) : (
            <div className="mt-5 overflow-hidden rounded-xl border border-line xl:flex xl:min-h-0 xl:flex-1 xl:flex-col">
              <div
                data-testid="client-files-header"
                className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,0.8fr)_minmax(7rem,0.75fr)_11rem] gap-4 bg-surface-2 px-4 py-2.5 font-sans text-2xs font-semibold uppercase tracking-[0.12em] text-fg-subtle"
              >
                <span>Filename</span>
                <span>Category</span>
                <span>Date</span>
                <span className="text-right">Actions</span>
              </div>

              <div data-testid="client-files-scroll-region" className="scrollbar-thin divide-y divide-line xl:min-h-0 xl:flex-1 xl:overflow-y-auto">
                {filteredDocuments.map((document) => (
                  <div
                    key={document.id}
                    className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,0.8fr)_minmax(7rem,0.75fr)_11rem] items-center gap-4 px-4 py-3 transition-colors hover:bg-surface-2/70"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <FileBadge mimeType={document.mimeType} />
                      <div className="min-w-0">
                        <p className="truncate font-sans text-sm font-semibold text-fg">{document.originalFilename}</p>
                        <p className="mt-0.5 truncate font-sans text-xs text-fg-subtle">{document.uploadedByName || document.uploadedByEmail || "Portal user"}</p>
                      </div>
                    </div>
                    <p className="truncate font-sans text-sm text-fg-muted">{formatDocumentCategory(document.category)}</p>
                    <p className="whitespace-nowrap font-sans text-sm tabular-nums text-fg-muted">{formatAddedDate(document.createdAt)}</p>
                    <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                      <a href={`/api/documents/download/${document.id}`} className={`${buttonStyles.secondary} ${buttonSizes.sm}`}>
                        <Icon name="download" size={14} />
                        Download
                      </a>
                      <button
                        type="button"
                        onClick={() => deletePortalDocument(document.id)}
                        disabled={deletingId === document.id}
                        className={`${buttonStyles.danger} ${buttonSizes.icon} h-8 w-8`}
                        aria-label={`Delete ${document.originalFilename}`}
                        title="Delete"
                      >
                        {deletingId === document.id ? (
                          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-danger/30 border-t-danger" />
                        ) : (
                          <Icon name="trash" size={15} />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6 xl:grid xl:h-full xl:min-h-0 xl:grid-rows-[minmax(0,1.15fr)_minmax(0,0.85fr)] xl:gap-6 xl:space-y-0">
          <section
            data-testid="request-form-card"
            className="rounded-2xl border border-line bg-surface p-5 shadow-elev-1 xl:flex xl:min-h-0 xl:flex-col xl:overflow-hidden"
          >
            <h3 className="font-sans text-[15px] font-semibold tracking-[-0.01em] text-fg">Request a document</h3>
            <p className="mt-1 font-sans text-sm leading-6 text-fg-muted">Stays on the client&apos;s dashboard until a matching upload arrives.</p>

            <div data-testid="request-form-scroll-region" className="scrollbar-thin mt-4 space-y-3.5 xl:min-h-0 xl:flex-1 xl:overflow-y-auto xl:px-1 xl:pb-1">
              <label className="block">
                <span className={fieldLabelStyles}>Category</span>
                <select
                  value={requestCategory}
                  onChange={(event) => setRequestCategory(event.target.value as keyof typeof DOCUMENT_CATEGORY_LABELS)}
                  className={inputStyles}
                >
                  {Object.entries(DOCUMENT_CATEGORY_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className={fieldLabelStyles}>Due date</span>
                <input type="date" value={requestDueDate} onChange={(event) => setRequestDueDate(event.target.value)} className={inputStyles} />
              </label>

              <label className="block">
                <span className={fieldLabelStyles}>Message</span>
                <textarea
                  value={requestMessage}
                  onChange={(event) => setRequestMessage(event.target.value)}
                  rows={3}
                  placeholder="Explain what should be uploaded."
                  className={`${inputStyles} h-auto py-2.5`}
                />
              </label>

              {requestError ? <Alert tone="danger">{requestError}</Alert> : null}
              {requestSuccess ? <Alert tone="success">{requestSuccess}</Alert> : null}
            </div>

            <button
              type="button"
              onClick={submitDocumentRequest}
              disabled={isPending}
              className={`${buttonStyles.primary} ${buttonSizes.md} mt-4 w-full xl:shrink-0`}
            >
              {isPending ? "Saving..." : "Create request"}
            </button>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5 shadow-elev-1 xl:flex xl:min-h-0 xl:flex-col xl:overflow-hidden">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-sans text-[15px] font-semibold tracking-[-0.01em] text-fg">Pending requests</h3>
              {pendingRequests.length > 0 ? <Badge tone="warning">{pendingRequests.length} open</Badge> : null}
            </div>
            <p className="mt-1 font-sans text-sm text-fg-muted">
              {pendingRequests.length > 0 ? "Waiting on the client." : "No open requests for this client."}
            </p>

            <div data-testid="pending-requests-scroll-region" className="scrollbar-thin mt-4 xl:min-h-0 xl:flex-1 xl:overflow-y-auto xl:pr-1">
              <RequestList requests={pendingRequests} compact emptyMessage="Create a request above when you need something from this client." />
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
