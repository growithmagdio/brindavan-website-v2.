// Client portal copy and structure. Wording and folder names follow the live WordPress
// client portal (brindavanaccounts.com/client/<company>/), recorded on 4 December 2026.
// The demo company, people and files below are fictional and exist only for the preview.

export const PORTAL_COPY = {
  greetingTitle: "Greetings from Brindavan",
  greetingLead: "Here you can find details regarding your company incorporation and compliance related data.",
  greetingBody:
    "Brindavan Accounts is a one-stop solution that offers 24/7 services in company incorporation, corporate secretarial, accounting and bookkeeping, payroll, tax filing, outsourced CFO, outsourced financial controllers (CFO), variable capital companies/funds, advisory, audit coordination, compliance, and errand services.",
  greetingContact: "Please get in touch with us should you require any assistance.",
  firmName: "Brindavan Lian Meng Pte. Ltd.",
  officeLabel: "Singapore Corporate Office",
  masterFilesNote: [
    "Dear Client,",
    "Please find below your company documents organised in multiple folders.",
    "You may select the appropriate folder to view the relevant documents and files.",
    "We request you NOT to share your login details with anyone, as the portal contains sensitive documents.",
  ],
  uploadsNote:
    "Upload statements, receipts, payroll inputs and filing records here. Each file is virus-scanned, stored in Singapore and sent straight to your Brindavan accountant. No email attachments or shared Dropbox links needed.",
  supportNote:
    "Questions about a filing, a document or your account? Open a ticket and your accountant replies here. You can attach files to any ticket.",
  complianceNote:
    "Statutory dates for your company, worked out from your financial year end using Brindavan's published compliance schedule. Your accountant confirms the exact dates for each filing.",
} as const;

export type PortalFile = {
  id: string;
  name: string;
  type: "pdf" | "xlsx" | "docx" | "jpg" | "zip" | "xbrl";
  sizeKb: number;
  updated: string; // ISO date
  addedBy: "Brindavan" | "You";
};

export type PortalFolder = {
  id: string;
  name: string;
  description: string;
  tone: string;
  files: PortalFile[];
};

export const MASTER_FOLDERS: PortalFolder[] = [
  {
    id: "acra",
    name: "ACRA Filings",
    description: "Annual returns, business profiles and lodgements",
    tone: "#7858C0",
    files: [
      { id: "f1", name: "Business Profile - Nov 2026.pdf", type: "pdf", sizeKb: 412, updated: "2026-11-18", addedBy: "Brindavan" },
      { id: "f2", name: "Annual Return FY2025 - Acknowledgement.pdf", type: "pdf", sizeKb: 236, updated: "2026-07-24", addedBy: "Brindavan" },
      { id: "f3", name: "Change of Registered Address - Lodgement.pdf", type: "pdf", sizeKb: 188, updated: "2026-03-09", addedBy: "Brindavan" },
    ],
  },
  {
    id: "bank",
    name: "Bank Statements & Advices",
    description: "Monthly statements and bank advices",
    tone: "#5B6CE0",
    files: [
      { id: "f4", name: "Bank Statement - Oct 2026.pdf", type: "pdf", sizeKb: 655, updated: "2026-11-05", addedBy: "You" },
      { id: "f5", name: "Bank Statement - Sep 2026.pdf", type: "pdf", sizeKb: 602, updated: "2026-10-04", addedBy: "You" },
      { id: "f6", name: "Remittance Advices Q3 2026.zip", type: "zip", sizeKb: 2140, updated: "2026-10-12", addedBy: "You" },
    ],
  },
  {
    id: "agreements",
    name: "Client Service Agreements",
    description: "Engagement letters and service agreements",
    tone: "#C24FC2",
    files: [
      { id: "f7", name: "Engagement Letter 2026-27 (signed).pdf", type: "pdf", sizeKb: 318, updated: "2026-04-02", addedBy: "Brindavan" },
      { id: "f8", name: "Corporate Secretarial Service Agreement.pdf", type: "pdf", sizeKb: 274, updated: "2025-04-15", addedBy: "Brindavan" },
    ],
  },
  {
    id: "shares",
    name: "Share Certificates",
    description: "Share certificates and register of members",
    tone: "#5A3BA8",
    files: [
      { id: "f9", name: "Share Certificate No. 001.pdf", type: "pdf", sizeKb: 142, updated: "2024-06-20", addedBy: "Brindavan" },
      { id: "f10", name: "Register of Members.xlsx", type: "xlsx", sizeKb: 38, updated: "2026-02-11", addedBy: "Brindavan" },
    ],
  },
  {
    id: "tax",
    name: "Tax Master",
    description: "ECI, Form C-S, NOAs and GST returns",
    tone: "#8A58D0",
    files: [
      { id: "f11", name: "Form C-S YA2026 - Submitted.pdf", type: "pdf", sizeKb: 520, updated: "2026-11-21", addedBy: "Brindavan" },
      { id: "f12", name: "ECI YA2026 - Acknowledgement.pdf", type: "pdf", sizeKb: 164, updated: "2026-03-27", addedBy: "Brindavan" },
      { id: "f13", name: "GST F5 Q3 2026 - Filed.pdf", type: "pdf", sizeKb: 210, updated: "2026-10-28", addedBy: "Brindavan" },
    ],
  },
  {
    id: "xbrl",
    name: "XBRL",
    description: "Financial statements in XBRL format",
    tone: "#6747B3",
    files: [{ id: "f14", name: "FS FY2025 - XBRL.xbrl", type: "xbrl", sizeKb: 1310, updated: "2026-07-18", addedBy: "Brindavan" }],
  },
];

export const UPLOAD_CATEGORIES = [
  "Bank statements & advices",
  "Receipts & invoices",
  "Payroll inputs",
  "Filing records",
  "Contracts & agreements",
  "Other",
] as const;

export type UploadStatus = "Received" | "In review" | "Filed";

export type PortalUpload = {
  id: string;
  name: string;
  category: (typeof UPLOAD_CATEGORIES)[number];
  sizeKb: number;
  uploaded: string;
  status: UploadStatus;
};

export const DEMO_UPLOADS: PortalUpload[] = [
  { id: "u1", name: "Receipts November 2026.zip", category: "Receipts & invoices", sizeKb: 4820, uploaded: "2026-12-02", status: "Received" },
  { id: "u2", name: "Payroll inputs - Nov 2026.xlsx", category: "Payroll inputs", sizeKb: 46, uploaded: "2026-11-28", status: "In review" },
  { id: "u3", name: "Bank Statement - Oct 2026.pdf", category: "Bank statements & advices", sizeKb: 655, uploaded: "2026-11-05", status: "Filed" },
  { id: "u4", name: "Supplier contract - Harbour Logistics.pdf", category: "Contracts & agreements", sizeKb: 390, uploaded: "2026-10-19", status: "Filed" },
];

export type TicketStatus = "Open" | "Closed";

export type TicketMessage = { from: "client" | "brindavan"; author: string; at: string; body: string; attachment?: string };

export type PortalTicket = {
  id: string;
  subject: string;
  topic: string;
  status: TicketStatus;
  updated: string;
  messages: TicketMessage[];
};

export const TICKET_TOPICS = ["Documents & uploads", "Tax & GST", "ACRA & secretarial", "Payroll", "Accounts & reports", "Billing", "Other"] as const;

export const DEMO_TICKETS: PortalTicket[] = [
  {
    id: "BR-1042",
    subject: "Please confirm GST F5 for Q4 2026",
    topic: "Tax & GST",
    status: "Open",
    updated: "2026-12-03",
    messages: [
      { from: "client", author: "Daniel Lim", at: "2026-12-02T10:14:00+08:00", body: "Hi team, can you confirm which documents you still need for the Q4 GST return?" },
      {
        from: "brindavan",
        author: "Brindavan Accounts",
        at: "2026-12-03T09:02:00+08:00",
        body: "Hi Daniel, we have October and November. Please upload the December bank statement and purchase invoices after month end and we'll file before 31 January.",
      },
    ],
  },
  {
    id: "BR-1037",
    subject: "Director change - documents uploaded",
    topic: "ACRA & secretarial",
    status: "Open",
    updated: "2026-11-27",
    messages: [
      {
        from: "client",
        author: "Daniel Lim",
        at: "2026-11-26T16:40:00+08:00",
        body: "I've attached the new director's passport and proof of address for the appointment.",
        attachment: "New director - KYC documents.pdf",
      },
      { from: "brindavan", author: "Brindavan Accounts", at: "2026-11-27T11:20:00+08:00", body: "Thank you. We'll prepare the resolution and send it for signature this week." },
    ],
  },
  {
    id: "BR-1019",
    subject: "Copy of business profile for bank",
    topic: "ACRA & secretarial",
    status: "Closed",
    updated: "2026-11-18",
    messages: [
      { from: "client", author: "Daniel Lim", at: "2026-11-17T09:05:00+08:00", body: "Our bank needs an updated business profile. Could you share one?" },
      { from: "brindavan", author: "Brindavan Accounts", at: "2026-11-18T10:30:00+08:00", body: "Done. It's in Master Files > ACRA Filings." },
    ],
  },
];

export const DEMO_CLIENT = {
  company: "Orchid Bay Trading Pte. Ltd.",
  uen: "2019XXXXXK",
  contact: "Daniel Lim",
  email: "daniel@orchidbay.example",
  financialYearEnd: { day: 31, month: 12 } as { day: number; month: number },
  accountant: "Your Brindavan accountant",
  gstRegistered: true,
};

export const DEMO_ACTIVITY = [
  { at: "2026-12-03", text: "Brindavan replied to ticket BR-1042" },
  { at: "2026-12-02", text: "You uploaded Receipts November 2026.zip" },
  { at: "2026-11-21", text: "Form C-S YA2026 added to Tax Master" },
  { at: "2026-11-18", text: "Business Profile - Nov 2026 added to ACRA Filings" },
];
