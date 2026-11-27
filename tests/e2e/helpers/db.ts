import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { TEST_ACCOUNTS } from "../../../scripts/portal-test-fixtures.mjs";
import { fetchPasswordSession } from "./auth";
import { getSupabaseEnv } from "./env";

type SeededPortalState = {
  client1: {
    clientId: string;
    downloadDocumentId: string;
    pendingRequestCategory: string | null;
  };
  client2: {
    clientId: string;
    documentId: string;
  };
};

let cachedState: SeededPortalState | null = null;

export function createServiceRoleClient() {
  const { serviceRoleKey, url } = getSupabaseEnv();
  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

// Talks to PostgREST directly with a signed-in user's JWT, bypassing the Next.js API
// routes, so RLS policies are the only thing standing between the caller and the data.
export async function createUserScopedClient(email: string) {
  const { anonKey, url } = getSupabaseEnv();
  const session = await fetchPasswordSession(email);

  return createClient(url, anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    },
  });
}

export async function getDocumentStorageReference(documentId: string) {
  const admin = createServiceRoleClient();
  const { data, error } = await admin
    .from("documents")
    .select("storage_bucket, storage_path")
    .eq("id", documentId)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function getSeededPortalState() {
  if (cachedState) {
    return cachedState;
  }

  const client1Account = TEST_ACCOUNTS.find((account) => account.email === "amelia@lioncity.test");
  const client2Account = TEST_ACCOUNTS.find((account) => account.email === "finance@marinaretail.test");

  if (!client1Account?.clientId || !client2Account?.clientId) {
    throw new Error("Unable to resolve seeded client accounts for the E2E suite.");
  }

  const admin = createServiceRoleClient();
  const [client1Docs, client2Docs, client1Requests] = await Promise.all([
    admin
      .from("documents")
      .select("id")
      .eq("client_id", client1Account.clientId)
      .neq("status", "deleted")
      .order("created_at", { ascending: false }),
    admin
      .from("documents")
      .select("id")
      .eq("client_id", client2Account.clientId)
      .neq("status", "deleted")
      .order("created_at", { ascending: false }),
    admin
      .from("document_requests")
      .select("category")
      .eq("client_id", client1Account.clientId)
      .eq("fulfilled", false)
      .order("created_at", { ascending: true })
      .limit(1),
  ]);

  if (client1Docs.error || client2Docs.error || client1Requests.error) {
    throw client1Docs.error || client2Docs.error || client1Requests.error;
  }

  const client1DownloadDocumentId = client1Docs.data?.[0]?.id;
  const client2DocumentId = client2Docs.data?.[0]?.id;

  if (!client1DownloadDocumentId || !client2DocumentId) {
    throw new Error("Expected seeded documents for both client 1 and client 2.");
  }

  cachedState = {
    client1: {
      clientId: client1Account.clientId,
      downloadDocumentId: client1DownloadDocumentId,
      pendingRequestCategory: client1Requests.data?.[0]?.category ?? null,
    },
    client2: {
      clientId: client2Account.clientId,
      documentId: client2DocumentId,
    },
  };

  return cachedState;
}

// Destructive tests get their own document so they never remove seeded rows that
// other specs search for; spec order differs between local runs and single-worker CI.
export async function createDisposableDocument(clientId: string, uploadedBy: string) {
  const admin = createServiceRoleClient();
  const documentId = randomUUID();
  const filename = `disposable-${documentId}.docx`;
  const storagePath = `client/${clientId}/${new Date().getFullYear()}/other/${documentId}-${filename}`;
  const mimeType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

  const { error: uploadError } = await admin.storage
    .from("portal-documents")
    .upload(storagePath, fs.readFileSync(getUploadFixturePath()), { contentType: mimeType });

  if (uploadError) {
    throw uploadError;
  }

  const { error: insertError } = await admin.from("documents").insert({
    client_id: clientId,
    filename,
    id: documentId,
    mime_type: mimeType,
    original_filename: filename,
    storage_bucket: "portal-documents",
    storage_path: storagePath,
    storage_provider: "supabase",
    uploaded_by: uploadedBy,
  });

  if (insertError) {
    throw insertError;
  }

  return documentId;
}

export async function getDocumentStatus(documentId: string) {
  const admin = createServiceRoleClient();
  const { data, error } = await admin.from("documents").select("status").eq("id", documentId).maybeSingle();

  if (error) {
    throw error;
  }

  return data?.status ?? null;
}

export async function getOpenRequestCount(clientId: string) {
  const admin = createServiceRoleClient();
  const { count, error } = await admin
    .from("document_requests")
    .select("id", { count: "exact", head: true })
    .eq("client_id", clientId)
    .eq("fulfilled", false);

  if (error) {
    throw error;
  }

  return count ?? 0;
}

export async function getAuditCountByAction(action: string, documentId?: string) {
  const admin = createServiceRoleClient();
  let query = admin.from("audit_trail").select("id", { count: "exact", head: true }).eq("action", action);

  if (documentId) {
    query = query.eq("document_id", documentId);
  }

  const { count, error } = await query;

  if (error) {
    throw error;
  }

  return count ?? 0;
}

export function getUploadFixturePath() {
  return path.join(process.cwd(), "public/downloads/Customer-KYC-Form.docx");
}

export function ensureFileExists(filePath: string) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing fixture file: ${filePath}`);
  }

  return filePath;
}
