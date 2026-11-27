import type { Enums } from "@/lib/supabase/database.types";

// Shared contract between the server-side metrics layer (src/lib/portal-metrics.ts,
// src/lib/compliance-calendar.ts) and the dashboard UI. Types only — safe to import
// from client components. All dates are bucketed in Asia/Singapore time.

export type DocumentCategory = Enums<"document_category">;

/** One calendar month. `month` is "YYYY-MM"; `label` is the short month name, e.g. "Oct". */
export type MonthlyPoint = {
  month: string;
  label: string;
  value: number;
};

/** Every document category is always present (zero-filled), sorted by count descending. */
export type CategoryCount = {
  category: DocumentCategory;
  label: string;
  count: number;
};

export type RequestHealth = {
  /** Unfulfilled requests whose due date is today or later, or that have no due date. */
  open: number;
  /** Unfulfilled requests whose due date is before today (SGT). */
  overdue: number;
  /** Requests fulfilled in the trailing 12 months. */
  fulfilled: number;
  /** Mean days from created_at to fulfilled_at over the trailing 12 months; null when none. */
  avgTurnaroundDays: number | null;
};

/** One day of portal activity from audit_trail. `date` is "YYYY-MM-DD". */
export type ActivityDay = {
  date: string;
  uploads: number;
  downloads: number;
  requests: number;
};

export type ComplianceAuthority = "IRAS" | "ACRA";

export type ComplianceDeadline = {
  /** Stable key, e.g. "eci-2025" or "gst-f5-2026-q3". */
  id: string;
  /** e.g. "Estimated Chargeable Income (ECI)". */
  item: string;
  authority: ComplianceAuthority;
  /** "YYYY-MM-DD" */
  dueDate: string;
  /** Whole days from today (SGT) to dueDate; 0 means due today. */
  daysUntil: number;
  /** e.g. "FY ending 31 Dec 2025" or "YA 2026" or "Jul–Sep 2026 quarter". */
  periodLabel: string;
  /** True when the obligation only applies to some companies (e.g. GST-registered only). */
  conditional: boolean;
  /** Short plain-English qualifier shown under the item, or null. */
  note: string | null;
};

export type FinancialYearEnd = {
  month: number; // 1-12
  day: number; // 1-31
};

export type ComplianceOutlook = {
  financialYearEnd: FinancialYearEnd;
  /** True when no client-specific FYE is stored and 31 December is assumed. */
  isDefaultFye: boolean;
  /** Next deadlines from today, soonest first. */
  upcoming: ComplianceDeadline[];
};

export type DocumentTotals = {
  documents: number;
  uploadedThisMonth: number;
  uploadedLastMonth: number;
  storageBytes: number;
};

export type ClientDashboardMetrics = {
  generatedAt: string;
  totals: DocumentTotals;
  /** Exactly 12 points, oldest first, ending with the current SGT month. Zero-filled. */
  uploadsByMonth: MonthlyPoint[];
  categories: CategoryCount[];
  requests: RequestHealth;
  compliance: ComplianceOutlook;
};

export type AttentionReason = "overdue_requests" | "stale_uploads" | "no_uploads";

export type AttentionItem = {
  clientId: string;
  companyName: string;
  reason: AttentionReason;
  overdueRequests: number;
  /** null when the client has never uploaded. */
  daysSinceLastUpload: number | null;
};

export type AdminDashboardMetrics = {
  generatedAt: string;
  totals: DocumentTotals & { activeClients: number };
  uploadsByMonth: MonthlyPoint[];
  categories: CategoryCount[];
  requests: RequestHealth;
  /** Exactly 30 points, oldest first, ending today (SGT). Zero-filled. */
  activityByDay: ActivityDay[];
  /** At most 6 clients, most urgent first. */
  attention: AttentionItem[];
};

export type ClientDetailMetrics = {
  totals: DocumentTotals;
  uploadsByMonth: MonthlyPoint[];
  categories: CategoryCount[];
  requests: RequestHealth;
};
