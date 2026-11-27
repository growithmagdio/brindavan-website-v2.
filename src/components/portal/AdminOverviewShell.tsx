"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { StackedColumnChart } from "@/components/charts/StackedColumnChart";
import { formatOneDecimal } from "@/components/charts/format";
import { Icon } from "@/components/dashboard/icons";
import { StatTile } from "@/components/dashboard/StatTile";
import { Alert, Badge, Card, EmptyState, Enter, PageHeader, buttonSizes, buttonStyles, fieldLabelStyles, inputStyles, type BadgeTone } from "@/components/dashboard/ui";
import { CategoryCard, RequestHealthCard, UploadTrendCard, formatShortDate } from "@/components/dashboard/widgets";
import { FileBadge, formatAddedDate } from "@/components/portal/DocumentTable";
import { DOCUMENT_CATEGORY_LABELS, formatDocumentCategory, type AdminClientSummary, type AdminDocumentListItem } from "@/lib/portal";
import type { AdminDashboardMetrics, AttentionItem } from "@/lib/portal-metrics-types";

type AdminOverviewShellProps = {
  clients: AdminClientSummary[];
  documents: AdminDocumentListItem[];
  metrics: AdminDashboardMetrics | null;
  userName: string;
};

const PAGE_SIZE = 25;

function greeting() {
  const hour = Number(new Intl.DateTimeFormat("en-SG", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Singapore" }).format(new Date()));
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

function attentionCopy(item: AttentionItem): { tone: BadgeTone; label: string } {
  if (item.reason === "overdue_requests") {
    return { tone: "danger", label: `${item.overdueRequests} overdue ${item.overdueRequests === 1 ? "request" : "requests"}` };
  }
  if (item.reason === "stale_uploads") {
    return { tone: "warning", label: `No uploads in ${item.daysSinceLastUpload} days` };
  }
  return { tone: "neutral", label: "No uploads yet" };
}

export function AdminOverviewShell({ clients, documents, metrics, userName }: AdminOverviewShellProps) {
  const [search, setSearch] = useState("");
  const [clientSearch, setClientSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | keyof typeof DOCUMENT_CATEGORY_LABELS>("all");
  const [yearFilter, setYearFilter] = useState<"all" | string>("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const searchTerm = search.trim().toLowerCase();
  const clientTerm = clientSearch.trim().toLowerCase();
  const yearOptions = useMemo(() => Array.from(new Set(documents.map((document) => String(document.year)))).sort().reverse(), [documents]);

  const filteredDocuments = useMemo(
    () =>
      documents.filter((document) => {
        if (categoryFilter !== "all" && document.category !== categoryFilter) return false;
        if (yearFilter !== "all" && String(document.year) !== yearFilter) return false;
        if (!searchTerm) return true;
        return [document.clientName, document.originalFilename].some((value) => value.toLowerCase().includes(searchTerm));
      }),
    [categoryFilter, documents, searchTerm, yearFilter],
  );

  const filteredClients = clients.filter((client) => !clientTerm || client.companyName.toLowerCase().includes(clientTerm));
  const maxFiles = Math.max(...clients.map((client) => client.documentCount), 1);
  const totalPendingRequests = clients.reduce((sum, client) => sum + client.pendingRequests, 0);
  const firstName = userName.split(/[\s@]/)[0];
  const months = metrics?.uploadsByMonth ?? [];

  return (
    <div className="space-y-8">
      <section id="overview" aria-label="Overview" className="scroll-mt-24 space-y-6">
        <Enter>
          <PageHeader
            eyebrow="Staff dashboard"
            title={`${greeting()}, ${firstName}`}
            description="Firm-wide view of client documents, outstanding requests and portal activity."
            actions={
              <Link href="/portal/admin/audit" className={`${buttonStyles.secondary} ${buttonSizes.md}`}>
                <Icon name="audit" size={16} />
                Open audit trail
              </Link>
            }
          />
        </Enter>

        {metrics ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Enter delay={60}>
                <StatTile label="Active clients" icon="clients" value={metrics.totals.activeClients} footnote={`${clients.length} on record`} />
              </Enter>
              <Enter delay={120}>
                <StatTile
                  label="Documents on file"
                  icon="documents"
                  value={metrics.totals.documents}
                  delta={{ value: metrics.totals.uploadedThisMonth, period: "this month", upIsGood: true }}
                  trend={months.map((month) => month.value)}
                  trendLabel="Firm-wide monthly uploads, last 12 months"
                />
              </Enter>
              <Enter delay={180}>
                <StatTile
                  label="Open requests"
                  icon="requests"
                  value={metrics.requests.open + metrics.requests.overdue}
                  footnote={
                    metrics.requests.overdue > 0 ? <span className="font-medium text-danger">{metrics.requests.overdue} overdue</span> : "None overdue"
                  }
                />
              </Enter>
              <Enter delay={240}>
                <StatTile
                  label="Avg. turnaround"
                  icon="clock"
                  value={metrics.requests.avgTurnaroundDays}
                  format={formatOneDecimal}
                  suffix="days"
                  footnote={metrics.requests.avgTurnaroundDays === null ? "No fulfilled requests yet" : "Request → upload, 12 mo"}
                />
              </Enter>
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
              <Enter delay={300} className="xl:col-span-2">
                <UploadTrendCard points={months} title="Firm-wide uploads" description="Documents received through the portal each month." />
              </Enter>
              <Enter delay={360}>
                <RequestHealthCard health={metrics.requests} description="Requests to clients across the practice." />
              </Enter>
            </div>
          </>
        ) : (
          <Alert tone="warning">Practice charts are temporarily unavailable. The document explorer and client list below are current.</Alert>
        )}
      </section>

      {metrics ? (
        <>
          <Card
            id="attention"
            title="Needs attention"
            description="Clients with overdue requests first, then clients who have gone quiet for more than 60 days."
            action={metrics.attention.length > 0 ? <Badge tone="warning" icon="attention">{metrics.attention.length}</Badge> : null}
          >
            {metrics.attention.length === 0 ? (
              <EmptyState icon="check" title="Every client is up to date">
                No overdue requests and no quiet accounts right now.
              </EmptyState>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {metrics.attention.map((item, index) => {
                  const copy = attentionCopy(item);
                  return (
                    <li key={item.clientId} className="enter" style={{ "--enter-delay": `${index * 60}ms` } as React.CSSProperties}>
                      <Link
                        href={`/portal/admin/clients/${item.clientId}`}
                        className="focus-ring group flex h-full items-center gap-3 rounded-xl border border-line bg-surface-2/60 p-4 transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface-2"
                      >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface font-sans text-sm font-semibold text-primary shadow-elev-1">
                          {item.companyName.slice(0, 1).toUpperCase()}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-sans text-sm font-semibold text-fg">{item.companyName}</span>
                          <span className="mt-1 block">
                            <Badge tone={copy.tone} icon={copy.tone === "neutral" ? "clock" : "alert"}>
                              {copy.label}
                            </Badge>
                          </span>
                        </span>
                        <Icon name="chevronRight" size={16} className="shrink-0 text-fg-subtle transition-transform duration-200 group-hover:translate-x-0.5" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <div className="grid gap-6 xl:grid-cols-3">
            <Card title="Portal activity" description="Uploads, downloads and new requests per day, last 30 days." className="xl:col-span-2">
              <StackedColumnChart
                ariaLabel="Portal activity per day over the last 30 days"
                series={[
                  { key: "uploads", label: "Uploads" },
                  { key: "downloads", label: "Downloads" },
                  { key: "requests", label: "Requests" },
                ]}
                data={metrics.activityByDay.map((day) => ({
                  key: day.date,
                  label: formatShortDate(`${day.date}T00:00:00+08:00`),
                  longLabel: formatShortDate(`${day.date}T00:00:00+08:00`),
                  values: { uploads: day.uploads, downloads: day.downloads, requests: day.requests },
                }))}
              />
            </Card>
            <CategoryCard categories={metrics.categories} description="Firm-wide library by document type." />
          </div>
        </>
      ) : null}

      <Card
        id="documents"
        title="Document explorer"
        description="Search by client or filename, narrow by category and year, and download the exact file you need."
        action={<span className="font-sans text-sm tabular-nums text-fg-subtle">{filteredDocuments.length} files</span>}
      >
        <div className="grid gap-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.7fr)]">
          <label className="block">
            <span className={fieldLabelStyles}>Search</span>
            <span className="relative block">
              <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle" />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Client or filename"
                className={`${inputStyles} pl-9`}
              />
            </span>
          </label>

          <label className="block">
            <span className={fieldLabelStyles}>Category</span>
            <select
              value={categoryFilter}
              onChange={(event) => {
                setCategoryFilter(event.target.value as "all" | keyof typeof DOCUMENT_CATEGORY_LABELS);
                setVisibleCount(PAGE_SIZE);
              }}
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
            <select
              value={yearFilter}
              onChange={(event) => {
                setYearFilter(event.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className={inputStyles}
            >
              <option value="all">All years</option>
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </label>
        </div>

        {filteredDocuments.length === 0 ? (
          <div className="mt-5">
            <EmptyState icon="search" title="No documents match the current filters" />
          </div>
        ) : (
          <div className="mt-5 overflow-hidden rounded-xl border border-line">
            <div className="hidden grid-cols-[minmax(0,1.8fr)_minmax(0,1.2fr)_minmax(0,0.9fr)_minmax(0,0.5fr)_auto] gap-4 bg-surface-2 px-4 py-2.5 font-sans text-2xs font-semibold uppercase tracking-[0.12em] text-fg-subtle lg:grid">
              <span>Filename</span>
              <span>Client</span>
              <span>Category</span>
              <span>Year</span>
              <span className="w-[10.5rem] text-right">Actions</span>
            </div>

            <ul className="divide-y divide-line">
              {filteredDocuments.slice(0, visibleCount).map((document) => (
                <li
                  key={document.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3.5 transition-colors hover:bg-surface-2/70 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1.2fr)_minmax(0,0.9fr)_minmax(0,0.5fr)_auto]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <FileBadge mimeType={document.mimeType} />
                    <div className="min-w-0">
                      <p className="truncate font-sans text-sm font-semibold text-fg">{document.originalFilename}</p>
                      <p className="mt-0.5 font-sans text-xs tabular-nums text-fg-subtle">{formatAddedDate(document.createdAt)}</p>
                    </div>
                  </div>
                  <div className="hidden min-w-0 lg:block">
                    <p className="truncate font-sans text-sm text-fg">{document.clientName}</p>
                    <p className="mt-0.5 truncate font-sans text-xs text-fg-subtle">{document.uploadedByName || document.uploadedByEmail || "Portal user"}</p>
                  </div>
                  <p className="hidden font-sans text-sm text-fg-muted lg:block">{formatDocumentCategory(document.category)}</p>
                  <p className="hidden font-sans text-sm tabular-nums text-fg-muted lg:block">{document.year}</p>
                  <div className="flex w-[10.5rem] items-center justify-end gap-1.5">
                    <Link href={`/portal/admin/clients/${document.clientId}`} className={`${buttonStyles.ghost} ${buttonSizes.sm}`}>
                      Open
                    </Link>
                    <a href={`/api/documents/download/${document.id}`} className={`${buttonStyles.secondary} ${buttonSizes.sm}`}>
                      <Icon name="download" size={14} />
                      Download
                    </a>
                  </div>
                  <p className="col-span-2 truncate font-sans text-xs text-fg-subtle lg:hidden">
                    {document.clientName} · {formatDocumentCategory(document.category)} · {document.year}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {filteredDocuments.length > visibleCount ? (
          <div className="mt-4 flex justify-center">
            <button type="button" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)} className={`${buttonStyles.secondary} ${buttonSizes.md}`}>
              Show {Math.min(PAGE_SIZE, filteredDocuments.length - visibleCount)} more
            </button>
          </div>
        ) : null}
      </Card>

      <Card
        id="clients"
        title="Clients"
        description="Last upload and open requests stay front and centre so follow-ups are easy."
        action={
          <span className="font-sans text-sm tabular-nums text-fg-subtle">
            {clients.length} total · {totalPendingRequests} open requests
          </span>
        }
      >
        <label className="block max-w-sm">
          <span className="sr-only">Search clients</span>
          <span className="relative block">
            <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle" />
            <input type="search" value={clientSearch} onChange={(event) => setClientSearch(event.target.value)} placeholder="Search clients" className={`${inputStyles} pl-9`} />
          </span>
        </label>

        {filteredClients.length === 0 ? (
          <div className="mt-5">
            <EmptyState icon="clients" title="No clients match that search" />
          </div>
        ) : (
          <div className="mt-5 overflow-hidden rounded-xl border border-line">
            <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,1.2fr)_auto] gap-4 bg-surface-2 px-4 py-2.5 font-sans text-2xs font-semibold uppercase tracking-[0.12em] text-fg-subtle lg:grid">
              <span>Client</span>
              <span>Files</span>
              <span>Open requests</span>
              <span>Last upload</span>
              <span className="w-[7rem] text-right">Actions</span>
            </div>
            <ul className="divide-y divide-line">
              {filteredClients.map((client) => (
                <li
                  key={client.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3.5 transition-colors hover:bg-surface-2/70 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,1.2fr)_auto]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary-soft font-sans text-sm font-semibold text-primary">
                      {client.companyName.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-sans text-sm font-semibold text-fg">{client.companyName}</p>
                      <p className="mt-0.5 truncate font-sans text-xs text-fg-subtle">
                        {client.assignedStaffName || client.assignedStaffEmail || client.contactEmail}
                      </p>
                    </div>
                  </div>
                  <div className="hidden items-center gap-3 lg:flex">
                    <span className="w-8 font-sans text-sm font-semibold tabular-nums text-fg">{client.documentCount}</span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-primary-soft">
                      <span
                        className="block h-full origin-left rounded-full bg-series-1 animate-[grow_1s_cubic-bezier(0.16,1,0.3,1)_both]"
                        style={{ width: `${(client.documentCount / maxFiles) * 100}%` }}
                      />
                    </span>
                  </div>
                  <div className="hidden lg:block">
                    {client.pendingRequests > 0 ? <Badge tone="warning" icon="requests">{client.pendingRequests} open</Badge> : <Badge tone="success" icon="check">Clear</Badge>}
                  </div>
                  <div className="hidden min-w-0 lg:block">
                    <p className="font-sans text-sm text-fg">{client.lastUploadAt ? formatAddedDate(client.lastUploadAt) : "No uploads yet"}</p>
                    {client.lastUploadFilename ? (
                      <p className="mt-0.5 truncate font-sans text-xs text-fg-subtle">
                        {client.lastUploadFilename}
                        {client.lastUploadCategory ? ` · ${formatDocumentCategory(client.lastUploadCategory)}` : ""}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex w-[7rem] justify-end">
                    <Link href={`/portal/admin/clients/${client.id}`} className={`${buttonStyles.primary} ${buttonSizes.sm}`}>
                      Open client
                    </Link>
                  </div>
                  <p className="col-span-2 font-sans text-xs text-fg-subtle lg:hidden">
                    {client.documentCount} files · {client.pendingRequests} open · {client.lastUploadAt ? `last upload ${formatAddedDate(client.lastUploadAt)}` : "no uploads yet"}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>
    </div>
  );
}
