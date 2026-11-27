"use client";

import { AreaChart } from "@/components/charts/AreaChart";
import { BarList } from "@/components/charts/BarList";
import { StatusBar } from "@/components/charts/StatusBar";
import { formatOneDecimal } from "@/components/charts/format";
import { Icon } from "@/components/dashboard/icons";
import { Badge, Card, EmptyState, type BadgeTone } from "@/components/dashboard/ui";
import type { PendingDocumentRequestItem } from "@/lib/portal";
import type { CategoryCount, ComplianceDeadline, ComplianceOutlook, MonthlyPoint, RequestHealth } from "@/lib/portal-metrics-types";

const SGT = "Asia/Singapore";
const dayMonth = new Intl.DateTimeFormat("en-SG", { day: "numeric", month: "short", timeZone: SGT });
const fullDate = new Intl.DateTimeFormat("en-SG", { day: "numeric", month: "short", year: "numeric", timeZone: SGT });
const monthYear = new Intl.DateTimeFormat("en-SG", { month: "long", year: "numeric", timeZone: "UTC" });

export function formatShortDate(value: string) {
  return dayMonth.format(new Date(value));
}

export function formatFullDate(value: string) {
  return fullDate.format(new Date(value));
}

/** "2026-10" → "October 2026" */
export function longMonthLabel(month: string) {
  return monthYear.format(new Date(`${month}-01T00:00:00Z`));
}

export function UploadTrendCard({ points, title, description }: { points: MonthlyPoint[]; title: string; description: string }) {
  const total = points.reduce((sum, point) => sum + point.value, 0);
  return (
    <Card
      title={title}
      description={description}
      className="h-full"
      action={<Badge tone="primary">{total.toLocaleString("en-SG")} in 12 months</Badge>}
    >
      <AreaChart
        data={points.map((point) => ({ key: point.month, label: point.label, longLabel: longMonthLabel(point.month), value: point.value }))}
        unit={["upload", "uploads"]}
        ariaLabel={`${title}, monthly uploads over the last 12 months`}
      />
    </Card>
  );
}

export function RequestHealthCard({ health, description }: { health: RequestHealth; description: string }) {
  return (
    <Card title="Request health" description={description} className="h-full">
      <StatusBar
        ariaLabel="Document requests by state"
        segments={[
          { key: "fulfilled", label: "Fulfilled (12 mo)", value: health.fulfilled, tone: "good", icon: <Icon name="check" size={14} strokeWidth={2.25} /> },
          { key: "open", label: "Open, on time", value: health.open, tone: "neutral", icon: <Icon name="clock" size={14} strokeWidth={2.25} /> },
          { key: "overdue", label: "Overdue", value: health.overdue, tone: "critical", icon: <Icon name="alert" size={14} strokeWidth={2.25} /> },
        ]}
      />
      <div className="mt-5 flex items-end justify-between rounded-xl bg-surface-2 px-4 py-3">
        <div>
          <p className="text-xs font-medium text-fg-muted">Average turnaround</p>
          <p className="mt-1 text-xl font-semibold tracking-[-0.02em] text-fg">
            {health.avgTurnaroundDays === null ? "—" : `${formatOneDecimal(health.avgTurnaroundDays)} days`}
          </p>
        </div>
        <p className="max-w-[9rem] text-right text-xs leading-5 text-fg-subtle">From request to matching upload</p>
      </div>
    </Card>
  );
}

export function CategoryCard({ categories, description }: { categories: CategoryCount[]; description: string }) {
  const total = categories.reduce((sum, category) => sum + category.count, 0);
  return (
    <Card title="Documents by category" description={description} className="h-full">
      {total === 0 ? (
        <EmptyState icon="documents" title="No documents yet">
          Category totals appear after the first upload.
        </EmptyState>
      ) : (
        <BarList
          ariaLabel="Document counts by type"
          unit="documents"
          items={categories.map((category) => ({ key: category.category, label: category.label, value: category.count }))}
        />
      )}
    </Card>
  );
}

function urgency(daysUntil: number): { tone: BadgeTone; label: string; fill: string } {
  const days = `${daysUntil} ${daysUntil === 1 ? "day" : "days"}`;
  if (daysUntil <= 7) return { tone: "danger", label: daysUntil === 0 ? "Due today" : `${days} left`, fill: "bg-status-critical" };
  if (daysUntil <= 30) return { tone: "warning", label: `${days} left`, fill: "bg-status-warning" };
  return { tone: "neutral", label: `in ${days}`, fill: "bg-series-1" };
}

function DeadlineRow({ deadline }: { deadline: ComplianceDeadline }) {
  const date = new Date(`${deadline.dueDate}T00:00:00+08:00`);
  const state = urgency(deadline.daysUntil);
  // Meter shows how much of a 120-day runway has been used up.
  const used = Math.min(Math.max(1 - deadline.daysUntil / 120, 0.04), 1);

  return (
    <li className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-4 py-3.5 first:pt-0 last:pb-0">
      <div className="flex h-[3.25rem] flex-col items-center justify-center rounded-xl border border-line bg-surface-2 leading-none">
        <span className="text-2xs font-semibold uppercase tracking-[0.1em] text-fg-subtle">{date.toLocaleString("en-SG", { month: "short", timeZone: SGT })}</span>
        <span className="mt-1 text-lg font-semibold text-fg">{date.toLocaleString("en-SG", { day: "numeric", timeZone: SGT })}</span>
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="truncate text-sm font-semibold text-fg">{deadline.item}</p>
          <Badge tone="neutral">{deadline.authority}</Badge>
        </div>
        <p className="mt-0.5 truncate text-xs text-fg-subtle">
          {deadline.periodLabel}
          {deadline.note ? ` · ${deadline.note}` : ""}
        </p>
        <div className="mt-2 flex items-center gap-3">
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3">
            <span className={`block h-full origin-left rounded-full ${state.fill} animate-[grow_1.1s_cubic-bezier(0.16,1,0.3,1)_both]`} style={{ width: `${used * 100}%` }} />
          </span>
          <Badge tone={state.tone} icon={state.tone === "neutral" ? "clock" : "alert"}>
            {state.label}
          </Badge>
        </div>
      </div>
    </li>
  );
}

export function ComplianceCard({ outlook, id }: { outlook: ComplianceOutlook; id?: string }) {
  return (
    <Card
      id={id}
      title="Compliance calendar"
      description="Your next statutory filing deadlines with IRAS and ACRA."
      className="h-full"
      action={<Badge tone="primary" icon="calendar">Next {outlook.upcoming.length}</Badge>}
    >
      <ol className="divide-y divide-line">
        {outlook.upcoming.map((deadline) => (
          <DeadlineRow key={deadline.id} deadline={deadline} />
        ))}
      </ol>
      {outlook.isDefaultFye ? (
        <p className="mt-4 flex gap-2 rounded-xl bg-surface-2 px-3.5 py-3 text-xs leading-5 text-fg-muted">
          <Icon name="alert" size={15} className="mt-px shrink-0 text-fg-subtle" />
          Dates assume a 31 December financial year end. Your Brindavan accountant will confirm the dates that apply to your company.
        </p>
      ) : null}
    </Card>
  );
}

function dueState(dueDate: string | null): { tone: BadgeTone; label: string } | null {
  if (!dueDate) return null;
  const today = new Date(new Date().toLocaleDateString("en-CA", { timeZone: SGT }));
  const due = new Date(dueDate);
  const days = Math.round((due.getTime() - today.getTime()) / 86_400_000);
  if (days < 0) return { tone: "danger", label: `Overdue · due ${formatShortDate(dueDate)}` };
  if (days <= 7) return { tone: "warning", label: days === 0 ? "Due today" : `Due ${formatShortDate(dueDate)}` };
  return { tone: "neutral", label: `Due ${formatShortDate(dueDate)}` };
}

export function RequestList({ requests, emptyMessage, compact = false }: { requests: PendingDocumentRequestItem[]; emptyMessage: string; compact?: boolean }) {
  if (requests.length === 0) {
    return (
      <EmptyState icon="check" title="You're all caught up">
        {emptyMessage}
      </EmptyState>
    );
  }

  return (
    <ul className={compact ? "space-y-2.5" : "grid gap-3 md:grid-cols-2"}>
      {requests.map((request, index) => {
        const due = dueState(request.dueDate);
        return (
          <li
            key={request.id}
            className="enter flex gap-3 rounded-xl border border-line bg-surface-2/60 p-4 transition-colors hover:border-line-strong"
            style={{ "--enter-delay": `${Math.min(index, 6) * 50}ms` } as React.CSSProperties}
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-warning-soft text-warning">
              <Icon name="requests" size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-fg">{request.category}</p>
                {due ? <Badge tone={due.tone}>{due.label}</Badge> : null}
              </div>
              <p className="mt-1 text-sm leading-6 text-fg-muted">{request.message || "A document is waiting for your upload."}</p>
              <p className="mt-1.5 text-xs text-fg-subtle">Requested {formatShortDate(request.createdAt)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
