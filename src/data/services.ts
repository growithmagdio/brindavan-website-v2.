import { serviceSlug } from "@/lib/constants";

export interface ServiceDetail {
  title: string;
  slug: string;
  shortDescription: string;
  heroSummary: string;
  supportPoints: string[];
}

const serviceDetailsSource = [
  {
    title: "Accounting & Bookkeeping",
    shortDescription:
      "Monthly bookkeeping, reconciliations, management accounts, and year-end support for Singapore businesses.",
    heroSummary:
      "Stay on top of your numbers with a disciplined bookkeeping workflow that keeps your records current, reviewable, and ready for reporting deadlines.",
    supportPoints: [
      "Ongoing bookkeeping and ledger maintenance aligned with your transaction volume.",
      "Bank and balance sheet reconciliations to keep reporting clean and current.",
      "Management accounts and year-end support for better decision-making.",
    ],
  },
  {
    title: "Advisory",
    shortDescription:
      "Practical business guidance across finance operations, structuring, and commercial decision support.",
    heroSummary:
      "Get finance-minded guidance when you need a sounding board on growth plans, operating structure, and business decisions that carry compliance implications.",
    supportPoints: [
      "Operational finance guidance shaped around how your business actually runs.",
      "Support on structuring, reporting expectations, and commercial tradeoffs.",
      "Practical recommendations you can act on without building an internal finance team first.",
    ],
  },
  {
    title: "Audit Co-ordination",
    shortDescription:
      "Audit preparation, schedules, document readiness, and smoother coordination with external auditors.",
    heroSummary:
      "Reduce the friction of audit season with cleaner schedules, organized support documents, and a clear point of coordination between your business and the audit team.",
    supportPoints: [
      "Preparation of schedules and supporting documents before requests pile up.",
      "Coordination with external auditors to keep timelines moving.",
      "Follow-up on open items so the audit process stays manageable for your team.",
    ],
  },
  {
    title: "Company Incorporation",
    shortDescription:
      "Singapore company setup support covering registration, onboarding, and early-stage compliance steps.",
    heroSummary:
      "Launch with the right setup from day one, from incorporation filings to the first compliance steps that new companies often miss after registration.",
    supportPoints: [
      "Guidance through incorporation requirements and registration paperwork.",
      "Support on initial entity setup, officers, and statutory basics.",
      "A smoother handoff into the recurring compliance work that follows incorporation.",
    ],
  },
  {
    title: "Compliance",
    shortDescription:
      "Annual return support, filing calendars, statutory upkeep, and deadline management that stays on track.",
    heroSummary:
      "Keep recurring compliance responsibilities visible and under control so deadlines do not get buried in ad hoc reminders and scattered follow-up.",
    supportPoints: [
      "Compliance calendar management across recurring statutory obligations.",
      "Tracking and follow-through on filings, records, and due dates.",
      "A more dependable operating rhythm for governance and reporting tasks.",
    ],
  },
  {
    title: "Corporate Secretary",
    shortDescription:
      "Resolutions, registers, officer updates, and corporate secretarial administration for ongoing entity maintenance.",
    heroSummary:
      "Handle company secretarial administration with the structure and documentation needed to keep your entity records accurate over time.",
    supportPoints: [
      "Preparation and maintenance of resolutions, registers, and statutory records.",
      "Support for officer changes, governance documentation, and corporate updates.",
      "Steady administrative coverage for ongoing entity maintenance needs.",
    ],
  },
  {
    title: "Payroll",
    shortDescription:
      "Payroll processing, payslips, CPF-related support, and recurring employee payment administration.",
    heroSummary:
      "Run payroll on a dependable cadence with clear inputs, documented processing steps, and less last-minute scrambling each pay cycle.",
    supportPoints: [
      "Recurring payroll processing and payslip administration.",
      "Structured collection of employee and payment inputs each cycle.",
      "Support around payroll-related compliance and recurring reporting needs.",
    ],
  },
  {
    title: "Tax Filing",
    shortDescription:
      "Corporate tax, personal tax, GST-related support, and filing preparation aligned with IRAS requirements.",
    heroSummary:
      "Stay prepared for filing deadlines with tax support that helps gather the right records, organize submissions, and reduce avoidable back-and-forth.",
    supportPoints: [
      "Preparation support for corporate, personal, and GST-related filings.",
      "Document collection and review ahead of IRAS submission timelines.",
      "A clearer filing process that reduces deadline pressure on your internal team.",
    ],
  },
  {
    title: "Outsourced CFO",
    shortDescription:
      "Cash flow visibility, planning, reporting, and finance leadership support without a full-time hire.",
    heroSummary:
      "Access higher-level finance support for planning, reporting, and decision-making when your business needs more than bookkeeping but not a full in-house CFO.",
    supportPoints: [
      "Cash flow visibility and practical finance planning support.",
      "Management reporting that helps founders and operators make decisions faster.",
      "Strategic finance input without the cost of a full-time executive hire.",
    ],
  },
  {
    title: "Nominee Director",
    shortDescription:
      "Support for nominee director arrangements where required as part of Singapore incorporation structures.",
    heroSummary:
      "Cover nominee director requirements with clearer coordination around documentation, expectations, and the broader incorporation structure.",
    supportPoints: [
      "Support around nominee director arrangements where structurally required.",
      "Coordination of documentation and administrative steps tied to the arrangement.",
      "A cleaner connection between incorporation setup and ongoing compliance needs.",
    ],
  },
  {
    title: "Payments",
    shortDescription:
      "Payment process support, documentation flow, and finance operations assistance tied to business transactions.",
    heroSummary:
      "Make finance operations easier to track with more organized payment support, approval follow-up, and documentation flow around business transactions.",
    supportPoints: [
      "Support for payment processing workflows and related finance operations.",
      "Better document handoff and follow-up around transactions and approvals.",
      "More consistency in how payment records move through the business.",
    ],
  },
  {
    title: "Errand",
    shortDescription:
      "Hands-on business support for administrative follow-up, coordination tasks, and operational loose ends.",
    heroSummary:
      "Get practical support on the loose ends and follow-up work that often slow down founders, administrators, and lean operating teams.",
    supportPoints: [
      "Administrative follow-up support across operational tasks and business coordination.",
      "Help keeping smaller but necessary tasks from turning into bottlenecks.",
      "Extra capacity for handling practical business errands that still need ownership.",
    ],
  },
] as const satisfies ReadonlyArray<Omit<ServiceDetail, "slug">>;

export const SERVICE_DETAILS: ServiceDetail[] = serviceDetailsSource.map((service) => ({
  ...service,
  slug: serviceSlug(service.title),
}));

export const FEATURED_SERVICE_SLUGS = [
  "accounting-bookkeeping",
  "company-incorporation",
  "tax-filing",
  "compliance",
  "corporate-secretary",
  "outsourced-cfo",
] as const;

export function getServiceBySlug(slug: string): ServiceDetail | undefined {
  return SERVICE_DETAILS.find((service) => service.slug === slug);
}
