// Brindavan's published compliance schedule, as shown on the WordPress portal's
// "Important Compliance Dates" page. Every table on that page follows the same rule:
// each deadline falls at the end of a fixed number of months after the financial year end.

export type ScheduleItem = {
  key: string;
  label: string;
  /** Months after FYE month; the deadline is the last day of that month. */
  monthsAfterFye?: number;
  /** Fixed calendar deadline instead (Form C/C-S, PSMD). */
  fixed?: { month: number; day: number; yearOffset: number };
  authority: "IRAS" | "ACRA" | "Company" | "MinLaw";
  conditional?: string;
};

export const SCHEDULE: ScheduleItem[] = [
  { key: "eci", label: "ECI tax submission", monthsAfterFye: 3, authority: "IRAS" },
  { key: "eci-pay", label: "Payment of tax based on NOA (ECI)", monthsAfterFye: 4, authority: "IRAS" },
  { key: "accounts", label: "Accounts finalisation - unaudited report / audited accounts", monthsAfterFye: 5, authority: "Company" },
  { key: "agm", label: "Annual general meeting", monthsAfterFye: 6, authority: "ACRA" },
  { key: "ar", label: "Annual return filing by secretary", monthsAfterFye: 7, authority: "ACRA" },
  { key: "formc", label: "Form C / Form C-S submission", fixed: { month: 11, day: 30, yearOffset: 1 }, authority: "IRAS" },
  { key: "psmd", label: "Semi-annual return for PSMD clients (gold and jewellery)", fixed: { month: 7, day: 31, yearOffset: 0 }, authority: "MinLaw", conditional: "PSMD clients only" },
];

export const GST_QUARTERS = [
  { label: "GST submission - quarter ending March", month: 4, day: 30 },
  { label: "GST submission - quarter ending June", month: 7, day: 31 },
  { label: "GST submission - quarter ending September", month: 10, day: 31 },
  { label: "GST submission - quarter ending December", month: 1, day: 31 },
];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function endOfMonth(year: number, month1: number) {
  return new Date(Date.UTC(year, month1, 0));
}

export function fyeLabel(fye: { day: number; month: number }) {
  return `${fye.day} ${MONTHS[fye.month - 1]}`;
}

/** Day-and-month label for the reference tables, e.g. "31 March" or "30 November (next year)". */
export function scheduleLabel(item: ScheduleItem, fyeMonth: number) {
  if (item.fixed) {
    return `${item.fixed.day} ${MONTHS[item.fixed.month - 1]}${item.fixed.yearOffset ? " (following year)" : ""}`;
  }
  const m = ((fyeMonth - 1 + (item.monthsAfterFye ?? 0)) % 12) + 1;
  const d = endOfMonth(2025, m).getUTCDate(); // non-leap reference year
  return `${d} ${MONTHS[m - 1]}`;
}

export type DeadlineEvent = {
  key: string;
  label: string;
  date: Date;
  authority: string;
  conditional?: string;
  cycle: string;
};

/** Concrete deadlines for one company: the current and next financial-year cycles plus GST quarters. */
export function deadlinesFor(fye: { day: number; month: number }, opts: { gst: boolean }, today = new Date()) {
  const events: DeadlineEvent[] = [];
  const y = today.getUTCFullYear();
  for (const fyYear of [y - 1, y]) {
    const cycle = `FY ending ${fye.day} ${MONTHS[fye.month - 1]} ${fyYear}`;
    for (const item of SCHEDULE) {
      if (item.key === "psmd") continue;
      const date = item.fixed
        ? new Date(Date.UTC(fyYear + item.fixed.yearOffset, item.fixed.month - 1, item.fixed.day))
        : endOfMonth(fyYear + Math.floor((fye.month - 1 + (item.monthsAfterFye ?? 0)) / 12), ((fye.month - 1 + (item.monthsAfterFye ?? 0)) % 12) + 1);
      events.push({ key: `${item.key}-${fyYear}`, label: item.label, date, authority: item.authority, conditional: item.conditional, cycle });
    }
  }
  if (opts.gst) {
    for (const year of [y, y + 1]) {
      for (const q of GST_QUARTERS) {
        events.push({ key: `gst-${year}-${q.month}`, label: q.label, date: new Date(Date.UTC(year, q.month - 1, q.day)), authority: "IRAS", cycle: "GST (quarterly)" });
      }
    }
  }
  const from = today.getTime() - 45 * 864e5;
  const to = today.getTime() + 400 * 864e5;
  return events.filter((e) => e.date.getTime() >= from && e.date.getTime() <= to).sort((a, b) => a.date.getTime() - b.date.getTime());
}

export function daysUntil(date: Date, today = new Date()) {
  const t = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  return Math.round((date.getTime() - t) / 864e5);
}

export const REFERENCE_FYES = [
  { day: 31, month: 12 },
  { day: 31, month: 3 },
  { day: 30, month: 6 },
  { day: 30, month: 9 },
];
