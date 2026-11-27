import type {
  ComplianceDeadline,
  ComplianceOutlook,
  FinancialYearEnd,
} from "@/lib/portal-metrics-types";

const DAY_MS = 86_400_000;
const SGT_OFFSET_MS = 8 * 60 * 60 * 1000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function lastDayOfMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

// Preserve month-end: 30 Jun + 7 months is 31 Jan, not 30 Jan.
function addMonths(date: Date, months: number): Date {
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const lastDay = lastDayOfMonth(target.getUTCFullYear(), target.getUTCMonth() + 1);
  const wasMonthEnd = date.getUTCDate() === lastDayOfMonth(date.getUTCFullYear(), date.getUTCMonth() + 1);
  target.setUTCDate(wasMonthEnd ? lastDay : Math.min(date.getUTCDate(), lastDay));
  return target;
}

/**
 * Standard recurring deadlines, checked against IRAS/ACRA guidance on 4 Oct 2026.
 * Assumes an ordinary private company, a recurring annual FYE and calendar GST
 * quarters; company-specific extensions and overseas branch registers are not modeled.
 * https://www.iras.gov.sg/taxes/corporate-income-tax/estimated-chargeable-income-(eci)-filing
 * https://www.iras.gov.sg/taxes/corporate-income-tax/basics-of-corporate-income-tax/corporate-income-tax-filing-season-2026
 * https://www.iras.gov.sg/taxes/goods-services-tax-(gst)/filing-gst/due-dates-and-requests-for-extension
 * https://www.acra.gov.sg/manage/companies/legal-requirements-common-offences/holding-annual-general-meetings/due-dates-requirements/
 * https://www.acra.gov.sg/manage/companies/legal-requirements-common-offences/filing-annual-returns-companies/deadline-requirements/
 */
export function getComplianceOutlook({
  financialYearEnd,
  now = new Date(),
  count = 5,
}: {
  financialYearEnd?: FinancialYearEnd;
  now?: Date;
  count?: number;
} = {}): ComplianceOutlook {
  // Product decision (Oct 2026): every client is treated as a 31 December FYE until a
  // per-client FYE field exists; the UI states this assumption next to the calendar.
  const fye = { ...(financialYearEnd ?? { month: 12, day: 31 }) };
  if (!Number.isFinite(now.getTime())) throw new RangeError("now must be a valid date");
  if (!Number.isSafeInteger(count) || count < 0) throw new RangeError("count must be a non-negative integer");
  if (
    !Number.isInteger(fye.month) || fye.month < 1 || fye.month > 12 ||
    !Number.isInteger(fye.day) || fye.day < 1 || fye.day > lastDayOfMonth(2000, fye.month)
  ) {
    throw new RangeError("financialYearEnd must be a valid month/day (29 February is supported)");
  }

  const todayString = new Date(now.getTime() + SGT_OFFSET_MS).toISOString().slice(0, 10);
  // UTC dates below represent calendar dates, not instants in Singapore.
  const today = new Date(`${todayString}T00:00:00Z`);
  const upcoming: ComplianceDeadline[] = [];
  const add = (date: Date, deadline: Omit<ComplianceDeadline, "dueDate" | "daysUntil">) => {
    if (date.getTime() < today.getTime()) return;
    upcoming.push({
      ...deadline,
      dueDate: date.toISOString().slice(0, 10),
      daysUntil: Math.round((date.getTime() - today.getTime()) / DAY_MS),
    });
  };

  // Start with the preceding FY (its YA return can still be upcoming). Each
  // full future year contributes eight deadlines; the extra years cover edges.
  const currentYear = today.getUTCFullYear();
  for (let year = currentYear - 1; count > 0 && year <= currentYear + Math.ceil(count / 8) + 1; year += 1) {
    const fyEnd = new Date(Date.UTC(year, fye.month - 1, Math.min(fye.day, lastDayOfMonth(year, fye.month))));
    const periodLabel = `FY ending ${fyEnd.getUTCDate()} ${MONTHS[fye.month - 1]} ${year}`;
    add(addMonths(fyEnd, 3), {
      id: `eci-${year}`, item: "Estimated Chargeable Income (ECI)", authority: "IRAS", periodLabel,
      conditional: false, note: "Unless an ECI filing waiver or exemption applies",
    });
    add(addMonths(fyEnd, 6), {
      id: `agm-${year}`, item: "Annual General Meeting (AGM)", authority: "ACRA", periodLabel,
      conditional: true, note: "Private companies may be exempt or dispense with an AGM",
    });
    add(addMonths(fyEnd, 7), {
      id: `annual-return-${year}`, item: "ACRA Annual Return", authority: "ACRA", periodLabel,
      conditional: false, note: null,
    });
    // YA is the calendar year following the year in which the FY ends,
    // including non-December FYEs (e.g. 31 Mar 2026 belongs to YA 2027).
    add(new Date(Date.UTC(year + 1, 10, 30)), {
      id: `corporate-tax-${year + 1}`, item: "Form C-S / C-S (Lite) / C", authority: "IRAS",
      periodLabel: `YA ${year + 1}`, conditional: false, note: "Unless IRAS has granted a filing waiver",
    });
    for (let quarter = 1; quarter <= 4; quarter += 1) {
      add(new Date(Date.UTC(year, quarter * 3 + 1, 0)), {
        id: `gst-f5-${year}-q${quarter}`, item: "GST F5", authority: "IRAS",
        periodLabel: `${MONTHS[(quarter - 1) * 3]}–${MONTHS[quarter * 3 - 1]} ${year} quarter`,
        conditional: true, note: "GST-registered companies only",
      });
    }
  }

  upcoming.sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.id.localeCompare(b.id));
  return { financialYearEnd: fye, isDefaultFye: financialYearEnd === undefined, upcoming: upcoming.slice(0, count) };
}
