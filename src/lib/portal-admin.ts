import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import {
  formatDocumentCategory,
  serializeDocumentList,
  type AdminAuditListItem,
  type AdminClientSummary,
  type AdminDocumentListItem,
  type PendingDocumentRequestItem,
  type PortalDocumentRow,
} from "@/lib/portal";
import type { Database, Json, Tables } from "@/lib/supabase/database.types";

type PortalSupabaseClient = SupabaseClient<Database>;

type ClientRow = Pick<Tables<"clients">, "assigned_staff_id" | "company_name" | "contact_email" | "contact_phone" | "id">;
type RequestRow = Pick<
  Tables<"document_requests">,
  "category" | "client_id" | "created_at" | "due_date" | "fulfilled" | "id" | "message" | "requested_by"
>;
type UserRow = Pick<Tables<"users">, "email" | "full_name" | "id">;
type DocumentRow = PortalDocumentRow & Pick<Tables<"documents">, "client_id" | "uploaded_by">;
type AuditRow = Pick<Tables<"audit_trail">, "action" | "client_id" | "created_at" | "document_id" | "id" | "metadata" | "user_id">;

function createUserMap(users: UserRow[]) {
  return new Map(users.map((user) => [user.id, user]));
}

function getMetadataFilename(metadata: Json | null) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    return null;
  }

  return typeof metadata.filename === "string" ? metadata.filename : null;
}

export async function getAdminDashboardData(supabase: PortalSupabaseClient): Promise<{
  clients: AdminClientSummary[];
  documents: AdminDocumentListItem[];
}> {
  const [{ data: clients, error: clientsError }, { data: documents, error: documentsError }, { data: requests, error: requestsError }, { data: users, error: usersError }] =
    await Promise.all([
      supabase.from("clients").select("assigned_staff_id, company_name, contact_email, contact_phone, id").order("company_name"),
      supabase
        .from("documents")
        .select("category, client_id, created_at, file_size, id, mime_type, notes, original_filename, status, uploaded_by, year")
        .neq("status", "deleted")
        .order("created_at", { ascending: false }),
      supabase
        .from("document_requests")
        .select("category, client_id, created_at, due_date, fulfilled, id, message, requested_by")
        .order("created_at", { ascending: false }),
      supabase.from("users").select("email, full_name, id"),
    ]);

  if (clientsError) {
    throw new Error(clientsError.message);
  }

  if (documentsError) {
    throw new Error(documentsError.message);
  }

  if (requestsError) {
    throw new Error(requestsError.message);
  }

  if (usersError) {
    throw new Error(usersError.message);
  }

  const clientRows = (clients || []) as ClientRow[];
  const documentRows = (documents || []) as DocumentRow[];
  const requestRows = (requests || []) as RequestRow[];
  const userRows = (users || []) as UserRow[];
  const userMap = createUserMap(userRows);
  const clientMap = new Map(clientRows.map((client) => [client.id, client]));
  const serializedDocuments = serializeDocumentList(documentRows);
  const pendingRequestCount = new Map<string, number>();
  const clientDocuments = new Map<string, DocumentRow[]>();

  requestRows.forEach((request) => {
    if (!request.fulfilled) {
      pendingRequestCount.set(request.client_id, (pendingRequestCount.get(request.client_id) || 0) + 1);
    }
  });

  documentRows.forEach((document) => {
    const currentDocuments = clientDocuments.get(document.client_id) || [];
    currentDocuments.push(document);
    clientDocuments.set(document.client_id, currentDocuments);
  });

  const clientSummaries: AdminClientSummary[] = clientRows.map((client) => {
    const documentsForClient = clientDocuments.get(client.id) || [];
    const lastUpload = documentsForClient[0] || null;
    const assignedStaff = client.assigned_staff_id ? userMap.get(client.assigned_staff_id) : null;

    return {
      id: client.id,
      companyName: client.company_name,
      contactEmail: client.contact_email,
      contactPhone: client.contact_phone,
      assignedStaffEmail: assignedStaff?.email || null,
      assignedStaffName: assignedStaff?.full_name || null,
      documentCount: documentsForClient.length,
      pendingRequests: pendingRequestCount.get(client.id) || 0,
      lastUploadAt: lastUpload?.created_at || null,
      lastUploadCategory: lastUpload?.category || null,
      lastUploadFilename: lastUpload?.original_filename || null,
    };
  });

  const adminDocuments: AdminDocumentListItem[] = serializedDocuments.map((document, index) => {
    const source = documentRows[index];
    const client = clientMap.get(source.client_id);
    const uploader = userMap.get(source.uploaded_by);

    return {
      ...document,
      clientId: source.client_id,
      clientName: client?.company_name || "Unknown client",
      uploadedByEmail: uploader?.email || null,
      uploadedByName: uploader?.full_name || null,
    };
  });

  return {
    clients: clientSummaries,
    documents: adminDocuments,
  };
}

export async function getAdminClientDetailData(
  supabase: PortalSupabaseClient,
  clientId: string,
): Promise<{
  client: ClientRow | null;
  documents: AdminDocumentListItem[];
  pendingRequests: PendingDocumentRequestItem[];
}> {
  const [{ data: client, error: clientError }, { data: documents, error: documentsError }, { data: requests, error: requestsError }, { data: users, error: usersError }] =
    await Promise.all([
      supabase.from("clients").select("assigned_staff_id, company_name, contact_email, contact_phone, id").eq("id", clientId).maybeSingle(),
      supabase
        .from("documents")
        .select("category, client_id, created_at, file_size, id, mime_type, notes, original_filename, status, uploaded_by, year")
        .eq("client_id", clientId)
        .neq("status", "deleted")
        .order("created_at", { ascending: false }),
      supabase
        .from("document_requests")
        .select("category, client_id, created_at, due_date, fulfilled, id, message, requested_by")
        .eq("client_id", clientId)
        .eq("fulfilled", false)
        .order("created_at", { ascending: false }),
      supabase.from("users").select("email, full_name, id"),
    ]);

  if (clientError) {
    throw new Error(clientError.message);
  }

  if (documentsError) {
    throw new Error(documentsError.message);
  }

  if (requestsError) {
    throw new Error(requestsError.message);
  }

  if (usersError) {
    throw new Error(usersError.message);
  }

  const userMap = createUserMap((users || []) as UserRow[]);
  const documentRows = (documents || []) as DocumentRow[];
  const serializedDocuments = serializeDocumentList(documentRows);
  const pendingRequestRows = (requests || []) as RequestRow[];

  return {
    client: (client as ClientRow | null) || null,
    documents: serializedDocuments.map((document, index) => {
      const source = documentRows[index];
      const uploader = userMap.get(source.uploaded_by);

      return {
        ...document,
        clientId: source.client_id,
        clientName: client?.company_name || "Unknown client",
        uploadedByEmail: uploader?.email || null,
        uploadedByName: uploader?.full_name || null,
      };
    }),
    pendingRequests: pendingRequestRows.map((request) => {
      const requester = userMap.get(request.requested_by);

      return {
        id: request.id,
        category: formatDocumentCategory(request.category),
        createdAt: request.created_at,
        dueDate: request.due_date,
        message: request.message,
        requestedByEmail: requester?.email || null,
        requestedByName: requester?.full_name || null,
      };
    }),
  };
}

export async function getAdminAuditEntries(
  supabase: PortalSupabaseClient,
  limit = 250,
): Promise<AdminAuditListItem[]> {
  const { data: auditRows, error: auditError } = await supabase
    .from("audit_trail")
    .select("action, client_id, created_at, document_id, id, metadata, user_id")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (auditError) {
    throw new Error(auditError.message);
  }

  const entries = (auditRows || []) as AuditRow[];
  const clientIds = Array.from(new Set(entries.map((entry) => entry.client_id).filter((value): value is string => Boolean(value))));
  const userIds = Array.from(new Set(entries.map((entry) => entry.user_id)));
  const documentIds = Array.from(new Set(entries.map((entry) => entry.document_id).filter((value): value is string => Boolean(value))));

  const [clientsResult, usersResult, documentsResult] = await Promise.all([
    clientIds.length > 0
      ? supabase.from("clients").select("company_name, id").in("id", clientIds)
      : Promise.resolve({ data: [], error: null }),
    userIds.length > 0
      ? supabase.from("users").select("email, full_name, id").in("id", userIds)
      : Promise.resolve({ data: [], error: null }),
    documentIds.length > 0
      ? supabase.from("documents").select("id, original_filename").in("id", documentIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (clientsResult.error) {
    throw new Error(clientsResult.error.message);
  }

  if (usersResult.error) {
    throw new Error(usersResult.error.message);
  }

  if (documentsResult.error) {
    throw new Error(documentsResult.error.message);
  }

  const clientMap = new Map(((clientsResult.data || []) as Pick<Tables<"clients">, "company_name" | "id">[]).map((client) => [client.id, client]));
  const userMap = createUserMap((usersResult.data || []) as UserRow[]);
  const documentMap = new Map(
    ((documentsResult.data || []) as Pick<Tables<"documents">, "id" | "original_filename">[]).map((document) => [document.id, document]),
  );

  return entries.map((entry) => {
    const actor = userMap.get(entry.user_id);
    const document = entry.document_id ? documentMap.get(entry.document_id) : null;
    const client = entry.client_id ? clientMap.get(entry.client_id) : null;

    return {
      id: entry.id,
      action: entry.action,
      actorEmail: actor?.email || null,
      actorName: actor?.full_name || null,
      clientId: entry.client_id,
      clientName: client?.company_name || null,
      createdAt: entry.created_at,
      documentId: entry.document_id,
      filename: document?.original_filename || getMetadataFilename(entry.metadata),
      metadata: entry.metadata,
    };
  });
}
