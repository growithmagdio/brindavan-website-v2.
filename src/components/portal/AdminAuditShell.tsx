"use client";

import { useMemo, useState } from "react";
import { AnimatedNumber } from "@/components/charts/AnimatedNumber";
import { Icon, type IconName } from "@/components/dashboard/icons";
import { Card, EmptyState, Enter, PageHeader, fieldLabelStyles, inputStyles } from "@/components/dashboard/ui";
import { type AdminAuditListItem } from "@/lib/portal";

type AdminAuditShellProps = {
  entries: AdminAuditListItem[];
};

type Action = AdminAuditListItem["action"];

const ACTION_LABELS: Record<Action, string> = {
  delete: "Delete",
  download: "Download",
  request_created: "Request created",
  request_fulfilled: "Request fulfilled",
  upload: "Upload",
  view: "View",
};

const ACTION_STYLE: Record<Action, { icon: IconName; chip: string }> = {
  upload: { icon: "upload", chip: "bg-primary-soft text-primary" },
  download: { icon: "download", chip: "bg-surface-3 text-fg-muted" },
  delete: { icon: "trash", chip: "bg-danger-soft text-danger" },
  view: { icon: "eye", chip: "bg-surface-3 text-fg-muted" },
  request_created: { icon: "requests", chip: "bg-warning-soft text-warning" },
  request_fulfilled: { icon: "check", chip: "bg-success-soft text-success" },
};

const SUMMARY: { label: string; actions: Action[]; icon: IconName }[] = [
  { label: "Uploads", actions: ["upload"], icon: "upload" },
  { label: "Downloads", actions: ["download", "view"], icon: "download" },
  { label: "Requests", actions: ["request_created", "request_fulfilled"], icon: "requests" },
  { label: "Deletions", actions: ["delete"], icon: "trash" },
];

const timestamp = new Intl.DateTimeFormat("en-SG", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Singapore",
});

export function AdminAuditShell({ entries }: AdminAuditShellProps) {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState<"all" | Action>("all");
  const searchTerm = search.trim().toLowerCase();

  const filteredEntries = useMemo(
    () =>
      entries.filter((entry) => {
        if (actionFilter !== "all" && entry.action !== actionFilter) {
          return false;
        }

        if (!searchTerm) {
          return true;
        }

        return [entry.clientName, entry.filename, entry.actorName, entry.actorEmail].some((value) => (value || "").toLowerCase().includes(searchTerm));
      }),
    [actionFilter, entries, searchTerm],
  );

  const counts = useMemo(() => {
    const byAction = new Map<Action, number>();
    filteredEntries.forEach((entry) => byAction.set(entry.action, (byAction.get(entry.action) || 0) + 1));
    return SUMMARY.map((group) => group.actions.reduce((sum, action) => sum + (byAction.get(action) || 0), 0));
  }, [filteredEntries]);

  return (
    <div className="space-y-6">
      <Enter>
        <PageHeader
          eyebrow="Staff dashboard"
          title="Audit trail"
          description={`Uploads, downloads, deletions and document requests across the portal. Showing the latest ${entries.length.toLocaleString("en-SG")} events.`}
        />
      </Enter>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {SUMMARY.map((group, index) => (
          <Enter key={group.label} delay={60 + index * 60}>
            <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-elev-1">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                <Icon name={group.icon} size={18} />
              </span>
              <div>
                <p className="font-sans text-xs font-medium text-fg-muted">{group.label}</p>
                <p className="mt-0.5 font-sans text-2xl font-semibold tracking-[-0.02em] text-fg">
                  <AnimatedNumber value={counts[index]} />
                </p>
              </div>
            </div>
          </Enter>
        ))}
      </div>

      <Enter delay={300}>
        <Card>
          <div className="grid gap-3 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <label className="block">
              <span className={fieldLabelStyles}>Search</span>
              <span className="relative block">
                <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Client, file, or actor"
                  className={`${inputStyles} pl-9`}
                />
              </span>
            </label>

            <label className="block">
              <span className={fieldLabelStyles}>Action</span>
              <select value={actionFilter} onChange={(event) => setActionFilter(event.target.value as "all" | Action)} className={inputStyles}>
                <option value="all">All actions</option>
                {Object.entries(ACTION_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {filteredEntries.length === 0 ? (
            <div className="mt-5">
              <EmptyState icon="audit" title="No audit entries match the current filters" />
            </div>
          ) : (
            <div className="mt-5 overflow-hidden rounded-xl border border-line">
              <div className="hidden grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,0.9fr)] gap-4 bg-surface-2 px-4 py-2.5 font-sans text-2xs font-semibold uppercase tracking-[0.12em] text-fg-subtle md:grid">
                <span>Action</span>
                <span>Client / file</span>
                <span>Actor</span>
                <span className="text-right">When (SGT)</span>
              </div>

              <ul className="divide-y divide-line">
                {filteredEntries.map((entry) => {
                  const style = ACTION_STYLE[entry.action];
                  return (
                    <li
                      key={entry.id}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 px-4 py-3 transition-colors hover:bg-surface-2/70 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,0.9fr)]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${style.chip}`}>
                          <Icon name={style.icon} size={15} />
                        </span>
                        <p className="truncate font-sans text-sm font-semibold text-fg">{ACTION_LABELS[entry.action]}</p>
                      </div>
                      <div className="hidden min-w-0 md:block">
                        <p className="truncate font-sans text-sm text-fg">{entry.clientName || "No client linked"}</p>
                        <p className="mt-0.5 truncate font-sans text-xs text-fg-subtle">{entry.filename || "No file attached"}</p>
                      </div>
                      <div className="hidden min-w-0 md:block">
                        <p className="truncate font-sans text-sm text-fg">{entry.actorName || entry.actorEmail || "Portal user"}</p>
                        <p className="mt-0.5 truncate font-sans text-xs text-fg-subtle">{entry.actorEmail || "Authenticated action"}</p>
                      </div>
                      <p className="text-right font-sans text-xs tabular-nums text-fg-muted md:text-sm">{timestamp.format(new Date(entry.createdAt))}</p>
                      <p className="col-span-2 truncate font-sans text-xs text-fg-subtle md:hidden">
                        {entry.clientName || "No client"} · {entry.filename || "no file"} · {entry.actorName || entry.actorEmail || "Portal user"}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </Card>
      </Enter>
    </div>
  );
}
