"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatStorage } from "@/components/charts/format";
import { Icon } from "@/components/dashboard/icons";
import { StatTile } from "@/components/dashboard/StatTile";
import { Alert, Card, Enter, PageHeader, buttonSizes, buttonStyles } from "@/components/dashboard/ui";
import { CategoryCard, ComplianceCard, RequestHealthCard, RequestList, UploadTrendCard } from "@/components/dashboard/widgets";
import { DocumentTable } from "@/components/portal/DocumentTable";
import { DocumentUploadZone } from "@/components/portal/DocumentUploadZone";
import type { DocumentListItem, PendingDocumentRequestItem } from "@/lib/portal";
import type { ClientDashboardMetrics, ComplianceOutlook } from "@/lib/portal-metrics-types";

type PortalDashboardShellProps = {
  canDelete: boolean;
  canUpload: boolean;
  companyName: string | null;
  /** Always present: computed from dates alone, so it survives a metrics failure. */
  compliance: ComplianceOutlook;
  initialDocuments: DocumentListItem[];
  metrics: ClientDashboardMetrics | null;
  pendingRequests: PendingDocumentRequestItem[];
  roleLabel: string;
  userName: string;
};

const currentMonth = new Intl.DateTimeFormat("en-SG", { month: "long", year: "numeric", timeZone: "Asia/Singapore" });

export function PortalDashboardShell({
  canDelete,
  canUpload,
  companyName,
  compliance,
  initialDocuments,
  metrics,
  pendingRequests,
  userName,
}: PortalDashboardShellProps) {
  const router = useRouter();
  const [documents, setDocuments] = useState(initialDocuments);
  const [requests, setRequests] = useState(pendingRequests);
  const [isRefreshing, startTransition] = useTransition();

  useEffect(() => {
    setDocuments(initialDocuments);
  }, [initialDocuments]);

  useEffect(() => {
    setRequests(pendingRequests);
  }, [pendingRequests]);

  function reloadDocuments() {
    startTransition(() => {
      router.refresh();
    });
  }

  const months = metrics?.uploadsByMonth ?? [];
  const previousMonth = months[months.length - 2]?.label ?? "last month";
  // The headline tile only shows obligations every company has; conditional ones
  // (e.g. GST F5 for GST-registered companies) stay in the calendar with their note.
  const nextDeadline = compliance.upcoming.find((deadline) => !deadline.conditional) ?? compliance.upcoming[0] ?? null;
  const openTotal = metrics ? metrics.requests.open + metrics.requests.overdue : requests.length;

  return (
    <div className="space-y-8">
      <section id="overview" aria-label="Overview" className="scroll-mt-24 space-y-6">
        <Enter>
          <PageHeader
            eyebrow="Welcome back"
            title={userName}
            description={
              <>
                {companyName ? <span className="font-medium text-fg">{companyName} · </span> : null}
                Here&apos;s where your records stand for {currentMonth.format(new Date())}.
              </>
            }
            actions={
              <>
                <button type="button" onClick={reloadDocuments} disabled={isRefreshing} className={`${buttonStyles.secondary} ${buttonSizes.md}`}>
                  <Icon name="refresh" size={16} className={isRefreshing ? "animate-spin" : ""} />
                  {isRefreshing ? "Refreshing..." : "Refresh"}
                </button>
                {canUpload ? (
                  <a href="#upload" className={`${buttonStyles.primary} ${buttonSizes.md}`}>
                    <Icon name="upload" size={16} />
                    Upload
                  </a>
                ) : null}
              </>
            }
          />
        </Enter>

        {metrics ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Enter delay={60}>
                <StatTile
                  label="Documents on file"
                  icon="documents"
                  value={metrics.totals.documents}
                  footnote={`${formatStorage(metrics.totals.storageBytes)} stored`}
                  trend={months.map((month) => month.value)}
                  trendLabel="Monthly uploads, last 12 months"
                />
              </Enter>
              <Enter delay={120}>
                <StatTile
                  label="Uploaded this month"
                  icon="upload"
                  value={metrics.totals.uploadedThisMonth}
                  delta={{ value: metrics.totals.uploadedThisMonth - metrics.totals.uploadedLastMonth, period: `vs ${previousMonth}`, upIsGood: true }}
                />
              </Enter>
              <Enter delay={180}>
                <StatTile
                  label="Open requests"
                  icon="requests"
                  value={openTotal}
                  footnote={
                    metrics.requests.overdue > 0 ? (
                      <span className="font-medium text-danger">{metrics.requests.overdue} overdue</span>
                    ) : (
                      "None overdue"
                    )
                  }
                />
              </Enter>
              <Enter delay={240}>
                <StatTile
                  label="Next filing deadline"
                  icon="calendar"
                  value={nextDeadline?.daysUntil ?? 0}
                  suffix={nextDeadline ? (nextDeadline.daysUntil === 1 ? "day" : "days") : undefined}
                  footnote={nextDeadline ? `${nextDeadline.item.split(" / ")[0].replace(/\s*\(.*\)$/, "")} · ${nextDeadline.authority}` : "No upcoming deadlines"}
                />
              </Enter>
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
              <Enter delay={300} className="xl:col-span-2">
                <UploadTrendCard points={months} title="Upload activity" description="Documents you've shared with Brindavan each month." />
              </Enter>
              <Enter delay={360}>
                <RequestHealthCard health={metrics.requests} description="How quickly requested documents reach us." />
              </Enter>
            </div>
          </>
        ) : (
          <Alert tone="warning">Your charts are temporarily unavailable. Your documents and requests below are up to date.</Alert>
        )}
      </section>

      <Enter delay={420}>
        <Card
          id="requests"
          title="Pending document requests"
          description="Documents your accountant has asked for. Upload them below and the request closes automatically."
          action={openTotal > 0 ? <span className="text-sm font-semibold tabular-nums text-fg-muted">{openTotal} open</span> : null}
        >
          <RequestList requests={requests} emptyMessage="There's nothing waiting on you right now." />
        </Card>
      </Enter>

      <div id="compliance" className="grid scroll-mt-24 gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <ComplianceCard outlook={compliance} />
        {metrics ? <CategoryCard categories={metrics.categories} description="What's in your library, by type." /> : null}
      </div>

      {canUpload ? (
        <div id="upload" className="scroll-mt-24">
          <DocumentUploadZone onUploadComplete={reloadDocuments} />
        </div>
      ) : null}

      <div id="documents" className="scroll-mt-24">
        <DocumentTable
          canDelete={canDelete}
          documents={documents}
          onDelete={(documentId) => {
            setDocuments((currentDocuments) => currentDocuments.filter((document) => document.id !== documentId));
          }}
        />
      </div>
    </div>
  );
}
