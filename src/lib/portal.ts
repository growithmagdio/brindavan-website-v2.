import type { Enums, Json, Tables } from "@/lib/supabase/database.types";

export const MAX_DOCUMENT_SIZE_BYTES = 25 * 1024 * 1024;

export const DOCUMENT_CATEGORY_LABELS: Record<Enums<"document_category">, string> = {
  bank_statements: "Bank Statements",
  receipts: "Receipts",
  tax_documents: "Tax Documents",
  contracts: "Contracts",
  correspondence: "Correspondence",
  other: "Other",
};

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export type DocumentListItem = {
  id: string;
  originalFilename: string;
  category: Enums<"document_category">;
  createdAt: string;
  fileSize: number | null;
  mimeType: string | null;
  status: Enums<"document_status">;
  notes: string | null;
  year: number;
};

export type PendingDocumentRequestItem = {
  id: string;
  category: string;
  createdAt: string;
  dueDate: string | null;
  message: string | null;
  requestedByEmail: string | null;
  requestedByName: string | null;
};

export type AdminClientSummary = {
  id: string;
  companyName: string;
  contactEmail: string;
  contactPhone: string | null;
  assignedStaffEmail: string | null;
  assignedStaffName: string | null;
  documentCount: number;
  pendingRequests: number;
  lastUploadAt: string | null;
  lastUploadCategory: Enums<"document_category"> | null;
  lastUploadFilename: string | null;
};

export type AdminDocumentListItem = DocumentListItem & {
  clientId: string;
  clientName: string;
  uploadedByEmail: string | null;
  uploadedByName: string | null;
};

export type AdminAuditListItem = {
  id: string;
  action: Enums<"audit_action">;
  clientId: string | null;
  clientName: string | null;
  createdAt: string;
  documentId: string | null;
  filename: string | null;
  actorEmail: string | null;
  actorName: string | null;
  metadata: Json | null;
};

export type PortalDocumentRow = Pick<
  Tables<"documents">,
  "category" | "created_at" | "file_size" | "id" | "mime_type" | "notes" | "original_filename" | "status" | "year"
>;

export function formatDocumentCategory(category: Enums<"document_category">) {
  return DOCUMENT_CATEGORY_LABELS[category];
}

export function isDocumentCategory(value: string): value is Enums<"document_category"> {
  return value in DOCUMENT_CATEGORY_LABELS;
}

export function isAllowedDocumentMimeType(mimeType: string) {
  return ALLOWED_DOCUMENT_MIME_TYPES.includes(mimeType);
}

export function formatBytes(bytes: number | null) {
  if (!bytes) {
    return "Unknown size";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function sanitizeDocumentFilename(filename: string) {
  return filename.replace(/[^\w.\-() ]+/g, "_");
}

export function serializeDocumentListItem(row: PortalDocumentRow): DocumentListItem {
  return {
    id: row.id,
    originalFilename: row.original_filename,
    category: row.category,
    createdAt: row.created_at,
    fileSize: row.file_size,
    mimeType: row.mime_type,
    status: row.status,
    notes: row.notes,
    year: row.year,
  };
}

export function serializeDocumentList(rows: PortalDocumentRow[]) {
  return rows.map(serializeDocumentListItem);
}

export function isStaffRole(role: Enums<"user_role"> | null | undefined) {
  return role === "staff" || role === "admin";
}
