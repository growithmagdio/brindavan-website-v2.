import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { getComplianceOutlook } from "@/lib/compliance-calendar";
import { DOCUMENT_CATEGORY_LABELS } from "@/lib/portal";
import type {
  ActivityDay,
  AdminDashboardMetrics,
  AttentionItem,
  CategoryCount,
  ClientDashboardMetrics,
  ClientDetailMetrics,
  DocumentCategory,
  MonthlyPoint,
  RequestHealth,
} from "@/lib/portal-metrics-types";
import type { Database, Tables } from "@/lib/supabase/database.types";

type PortalSupabaseClient = SupabaseClient<Database>;
type DocumentRow = Pick<Tables<"documents">, "category" | "client_id" | "created_at" | "file_size">;
type RequestRow = Pick<Tables<"document_requests">, "client_id" | "created_at" | "due_date" | "fulfilled" | "fulfilled_at">;
type ClientRow = Pick<Tables<"clients">, "id" | "company_name">;
type AuditRow = Pick<Tables<"audit_trail">, "action" | "created_at">;

const DAY_MS = 86_400_000;
const SGT_OFFSET_MS = 8 * 60 * 60 * 1000;
const PAGE_SIZE = 1000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function singaporeDate(instant: string | Date): string {
  return new Date(new Date(instant).getTime() + SGT_OFFSET_MS).toISOString().slice(0, 10);
}

function getWindow(now: Date) {
  if (!Number.isFinite(now.getTime())) throw new RangeError("now must be a valid date");
  const today = singaporeDate(now);
  const localNow = new Date(now.getTime() + SGT_OFFSET_MS);
  const year = localNow.getUTCFullYear();
  const month = localNow.getUTCMonth();
  // Rolling twelve calendar months, preserving local time and clamping leap day.
  const trailingStart = new Date(localNow);
  trailingStart.setUTCDate(1);
  trailingStart.setUTCFullYear(year - 1);
  trailingStart.setUTCDate(Math.min(localNow.getUTCDate(), new Date(Date.UTC(year - 1, month + 1, 0)).getUTCDate()));
  const fulfilledSince = new Date(trailingStart.getTime() - SGT_OFFSET_MS).toISOString();
  const activityStart = new Date(Date.parse(`${today}T00:00:00Z`) - 29 * DAY_MS).toISOString().slice(0, 10);
  const uploadsByMonth: MonthlyPoint[] = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 11 + index, 1));
    return { month: date.toISOString().slice(0, 7), label: MONTHS[date.getUTCMonth()], value: 0 };
  });
  return { today, fulfilledSince, activityStart, uploadsByMonth, nowIso: now.toISOString() };
}

type MetricWindow = ReturnType<typeof getWindow>;

// Charts are an enhancement: a stalled database must degrade the dashboard to its
// "charts unavailable" state, never hang the page. Each page query gets this budget.
const QUERY_TIMEOUT_MS = 8_000;
// Hard ceiling on pages per collection (200 × PAGE_SIZE rows) so a misbehaving range
// response can never turn into an unbounded loop.
const MAX_PAGES = 200;

type PageQuery<Row> = PromiseLike<{ data: Row[] | null; error: { message: string } | null }> & {
  abortSignal: (signal: AbortSignal) => PromiseLike<{ data: Row[] | null; error: { message: string } | null }>;
};

// Stable unique ordering is supplied by every caller. Continue until empty,
// advancing by actual rows received so even a server cap below 1000 is safe.
async function readAll<Row>(page: (from: number, to: number) => PageQuery<Row>): Promise<Row[]> {
  const rows: Row[] = [];
  for (let pageIndex = 0; pageIndex < MAX_PAGES; pageIndex += 1) {
    const { data, error } = await page(rows.length, rows.length + PAGE_SIZE - 1).abortSignal(AbortSignal.timeout(QUERY_TIMEOUT_MS));
    if (error) throw new Error(error.message);
    if (!data?.length) return rows;
    rows.push(...data);
  }
  throw new Error(`Metrics query exceeded ${MAX_PAGES} pages`);
}

function readDocuments(supabase: PortalSupabaseClient, window: MetricWindow, clientId?: string) {
  return readAll<DocumentRow>((from, to) => {
    let query = supabase.from("documents")
      .select("category, client_id, created_at, file_size")
      .neq("status", "deleted").lte("created_at", window.nowIso).order("id");
    if (clientId !== undefined) query = query.eq("client_id", clientId);
    return query.range(from, to);
  });
}

function readRequests(supabase: PortalSupabaseClient, window: MetricWindow, clientId?: string) {
  return readAll<RequestRow>((from, to) => {
    let query = supabase.from("document_requests")
      .select("client_id, created_at, due_date, fulfilled, fulfilled_at")
      .lte("created_at", window.nowIso)
      .or(`fulfilled.eq.false,fulfilled_at.gte.${window.fulfilledSince}`).order("id");
    if (clientId !== undefined) query = query.eq("client_id", clientId);
    return query.range(from, to);
  });
}

function summarizeRequests(requests: RequestRow[], window: MetricWindow): RequestHealth {
  const health: RequestHealth = { open: 0, overdue: 0, fulfilled: 0, avgTurnaroundDays: null };
  let turnaroundDays = 0;
  for (const request of requests) {
    if (!request.fulfilled) {
      if (request.due_date && request.due_date < window.today) health.overdue += 1;
      else health.open += 1;
    } else if (request.fulfilled_at) {
      const fulfilledAt = Date.parse(request.fulfilled_at);
      if (fulfilledAt >= Date.parse(window.fulfilledSince) && fulfilledAt <= Date.parse(window.nowIso)) {
        health.fulfilled += 1;
        turnaroundDays += (fulfilledAt - Date.parse(request.created_at)) / DAY_MS;
      }
    }
  }
  if (health.fulfilled > 0) health.avgTurnaroundDays = turnaroundDays / health.fulfilled;
  return health;
}

function summarize(documents: DocumentRow[], requests: RequestRow[], window: MetricWindow): ClientDetailMetrics {
  const uploadsByMonth = window.uploadsByMonth.map((point) => ({ ...point }));
  const months = new Map(uploadsByMonth.map((point) => [point.month, point]));
  const categories: CategoryCount[] = (Object.keys(DOCUMENT_CATEGORY_LABELS) as DocumentCategory[])
    .map((category) => ({ category, label: DOCUMENT_CATEGORY_LABELS[category], count: 0 }));
  const categoryCounts = new Map(categories.map((category) => [category.category, category]));
  let storageBytes = 0;
  for (const document of documents) {
    const point = months.get(singaporeDate(document.created_at).slice(0, 7));
    if (point) point.value += 1;
    const category = categoryCounts.get(document.category);
    if (category) category.count += 1;
    storageBytes += document.file_size ?? 0;
  }
  categories.sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  return {
    totals: {
      documents: documents.length,
      uploadedThisMonth: uploadsByMonth[11].value,
      uploadedLastMonth: uploadsByMonth[10].value,
      storageBytes,
    },
    uploadsByMonth,
    categories,
    requests: summarizeRequests(requests, window),
  };
}

function getAttention(clients: ClientRow[], documents: DocumentRow[], requests: RequestRow[], window: MetricWindow): AttentionItem[] {
  const lastUploads = new Map<string, number>();
  for (const document of documents) {
    const timestamp = Date.parse(document.created_at);
    if (timestamp > (lastUploads.get(document.client_id) ?? -Infinity)) lastUploads.set(document.client_id, timestamp);
  }
  const overdueCounts = new Map<string, number>();
  for (const request of requests) {
    if (!request.fulfilled && request.due_date && request.due_date < window.today) {
      overdueCounts.set(request.client_id, (overdueCounts.get(request.client_id) ?? 0) + 1);
    }
  }
  const attention: AttentionItem[] = [];
  for (const client of clients) {
    const lastUpload = lastUploads.get(client.id);
    const daysSinceLastUpload = lastUpload === undefined ? null
      : Math.round((Date.parse(window.today) - Date.parse(singaporeDate(new Date(lastUpload)))) / DAY_MS);
    const overdueRequests = overdueCounts.get(client.id) ?? 0;
    const reason = overdueRequests > 0 ? "overdue_requests"
      : daysSinceLastUpload === null ? "no_uploads"
        : daysSinceLastUpload > 60 ? "stale_uploads" : null;
    if (reason) attention.push({ clientId: client.id, companyName: client.company_name, reason, overdueRequests, daysSinceLastUpload });
  }
  const priority = { overdue_requests: 0, stale_uploads: 1, no_uploads: 2 };
  attention.sort((a, b) => priority[a.reason] - priority[b.reason]
    || b.overdueRequests - a.overdueRequests
    || (b.daysSinceLastUpload ?? -1) - (a.daysSinceLastUpload ?? -1)
    || a.companyName.localeCompare(b.companyName) || a.clientId.localeCompare(b.clientId));
  return attention.slice(0, 6);
}

function summarizeActivity(events: AuditRow[], window: MetricWindow): ActivityDay[] {
  const activity: ActivityDay[] = Array.from({ length: 30 }, (_, index) => ({
    date: new Date(Date.parse(`${window.activityStart}T00:00:00Z`) + index * DAY_MS).toISOString().slice(0, 10),
    uploads: 0, downloads: 0, requests: 0,
  }));
  const days = new Map(activity.map((day) => [day.date, day]));
  for (const event of events) {
    const day = days.get(singaporeDate(event.created_at));
    if (!day) continue;
    if (event.action === "upload") day.uploads += 1;
    else if (event.action === "download") day.downloads += 1;
    else if (event.action === "request_created") day.requests += 1;
  }
  return activity;
}

/** All queries use the caller's user-scoped client; visibility remains subject to RLS. */
export async function getClientDetailMetrics(
  supabase: PortalSupabaseClient,
  clientId: string,
  now = new Date(),
): Promise<ClientDetailMetrics> {
  const window = getWindow(now);
  const [documents, requests] = await Promise.all([
    readDocuments(supabase, window, clientId), readRequests(supabase, window, clientId),
  ]);
  return summarize(documents, requests, window);
}

export async function getClientDashboardMetrics(
  supabase: PortalSupabaseClient,
  clientId: string,
  now = new Date(),
): Promise<ClientDashboardMetrics> {
  const metrics = await getClientDetailMetrics(supabase, clientId, now);
  return { ...metrics, generatedAt: now.toISOString(), compliance: getComplianceOutlook({ now }) };
}

export async function getAdminDashboardMetrics(
  supabase: PortalSupabaseClient,
  now = new Date(),
): Promise<AdminDashboardMetrics> {
  const window = getWindow(now);
  const [documents, requests, clients, events] = await Promise.all([
    readDocuments(supabase, window),
    readRequests(supabase, window),
    readAll<ClientRow>((from, to) => supabase.from("clients").select("id, company_name")
      .eq("is_active", true).order("id").range(from, to)),
    // Historical activity remains an event count even if its document is later deleted.
    readAll<AuditRow>((from, to) => supabase.from("audit_trail").select("action, created_at")
      .in("action", ["upload", "download", "request_created"])
      .gte("created_at", `${window.activityStart}T00:00:00+08:00`).lte("created_at", window.nowIso)
      .order("id").range(from, to)),
  ]);
  const metrics = summarize(documents, requests, window);
  return {
    ...metrics,
    generatedAt: window.nowIso,
    totals: { ...metrics.totals, activeClients: clients.length },
    activityByDay: summarizeActivity(events, window),
    attention: getAttention(clients, documents, requests, window),
  };
}
