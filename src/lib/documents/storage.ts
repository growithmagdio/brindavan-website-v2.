import "server-only";

import type { Enums, Tables } from "@/lib/supabase/database.types";
import { GoogleDriveDocumentStorageProvider } from "@/lib/documents/providers/google-drive-provider";
import { SupabaseDocumentStorageProvider } from "@/lib/documents/providers/supabase-storage-provider";

export const DEFAULT_DOCUMENT_STORAGE_PROVIDER: Enums<"storage_provider"> = "supabase";
export const DEFAULT_PORTAL_DOCUMENTS_BUCKET = process.env.SUPABASE_PORTAL_DOCUMENTS_BUCKET?.trim() || "portal-documents";

export type ProviderDocumentReference = {
  clientId: string;
  gdriveFileId: string | null;
  gdriveLink: string | null;
  storageBucket: string | null;
  storageObjectVersion: string | null;
  storagePath: string | null;
  storageProvider: Enums<"storage_provider">;
};

export type UploadDocumentInput = {
  buffer: Buffer;
  category: Enums<"document_category">;
  clientFolderId?: string | null;
  clientId: string;
  clientName: string;
  documentId: string;
  filename: string;
  mimeType: string;
  year: number;
};

export type UploadDocumentResult = {
  clientFolderId?: string | null;
  filename: string;
  providerReference: ProviderDocumentReference;
};

export type UploadTargetInput = Omit<UploadDocumentInput, "buffer" | "clientFolderId" | "clientName" | "mimeType">;

// A provider-issued slot the browser uploads into directly, bypassing the
// serverless request body limit (4.5 MB on Vercel).
export type DocumentUploadTarget = {
  filename: string;
  providerReference: ProviderDocumentReference;
  token: string;
  uploadUrl: string;
};

export type StoredObjectMetadata = {
  contentType: string | null;
  size: number;
  version: string | null;
};

export type DownloadDocumentResult = {
  body: ArrayBuffer | Blob | ReadableStream<Uint8Array>;
  contentType: string | null;
};

export interface DocumentStorageProvider {
  createUploadTarget(input: UploadTargetInput): Promise<DocumentUploadTarget>;
  deleteDocument(reference: ProviderDocumentReference): Promise<void>;
  downloadDocument(reference: ProviderDocumentReference): Promise<DownloadDocumentResult>;
  getObjectMetadata(reference: ProviderDocumentReference): Promise<StoredObjectMetadata | null>;
  readonly provider: Enums<"storage_provider">;
  uploadDocument(input: UploadDocumentInput): Promise<UploadDocumentResult>;
}

type ProviderDocumentFields = Pick<
  Tables<"documents">,
  "client_id" | "gdrive_file_id" | "gdrive_link" | "storage_bucket" | "storage_object_version" | "storage_path" | "storage_provider"
>;

function isStorageProvider(value: string): value is Enums<"storage_provider"> {
  return value === "supabase" || value === "google_drive";
}

function getConfiguredStorageProvider() {
  const configuredProvider = process.env.DOCUMENT_STORAGE_PROVIDER?.trim();

  if (!configuredProvider) {
    return DEFAULT_DOCUMENT_STORAGE_PROVIDER;
  }

  if (!isStorageProvider(configuredProvider)) {
    throw new Error(`Unsupported document storage provider: ${configuredProvider}`);
  }

  return configuredProvider;
}

const providers: Record<Enums<"storage_provider">, DocumentStorageProvider> = {
  google_drive: new GoogleDriveDocumentStorageProvider(),
  supabase: new SupabaseDocumentStorageProvider({
    bucket: DEFAULT_PORTAL_DOCUMENTS_BUCKET,
  }),
};

export function getProviderDocumentReference(document: ProviderDocumentFields): ProviderDocumentReference {
  return {
    clientId: document.client_id,
    gdriveFileId: document.gdrive_file_id,
    gdriveLink: document.gdrive_link,
    storageBucket: document.storage_bucket,
    storageObjectVersion: document.storage_object_version,
    storagePath: document.storage_path,
    storageProvider: document.storage_provider ?? (document.gdrive_file_id ? "google_drive" : DEFAULT_DOCUMENT_STORAGE_PROVIDER),
  };
}

export function getDocumentStorageProvider(provider = getConfiguredStorageProvider()) {
  return providers[provider];
}

export async function uploadDocument(input: UploadDocumentInput) {
  return getDocumentStorageProvider().uploadDocument(input);
}

export async function downloadDocument(reference: ProviderDocumentReference) {
  return getDocumentStorageProvider(reference.storageProvider).downloadDocument(reference);
}

export async function deleteDocument(reference: ProviderDocumentReference) {
  return getDocumentStorageProvider(reference.storageProvider).deleteDocument(reference);
}

export async function createDocumentUploadTarget(input: UploadTargetInput) {
  return getDocumentStorageProvider().createUploadTarget(input);
}

export async function getDocumentObjectMetadata(reference: ProviderDocumentReference) {
  return getDocumentStorageProvider(reference.storageProvider).getObjectMetadata(reference);
}
