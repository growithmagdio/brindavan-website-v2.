import { Resend } from "resend";
import { getResendEnv } from "@/lib/env";
import { DEFAULT_PORTAL_DOCUMENTS_BUCKET, deleteDocument, getDocumentObjectMetadata, type ProviderDocumentReference } from "@/lib/documents/storage";
import { parseClientStoragePath } from "@/lib/documents/providers/supabase-storage-provider";
import { getAuditRequestContext, getPortalAuthContext, recordAuditEvent } from "@/lib/portal-server";
import { MAX_DOCUMENT_SIZE_BYTES, isAllowedDocumentMimeType, sanitizeDocumentFilename } from "@/lib/portal";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type FinalizePayload = {
  originalFilename?: unknown;
  storagePath?: unknown;
};

const UNIQUE_VIOLATION = "23505";

// Step 2 of 2: the browser has already PUT the file to the signed URL issued by
// /api/documents/upload/sign. Re-derive everything from the stored object rather
// than trusting the client, then record the document.
export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const adminSupabase = createSupabaseAdminClient();
  const { user, profile } = await getPortalAuthContext(supabase);

  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  if (!profile?.client_id) {
    return Response.json({ error: "Your portal account is not linked to a client yet." }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as FinalizePayload | null;
  const { originalFilename, storagePath } = body ?? {};

  if (typeof storagePath !== "string" || typeof originalFilename !== "string" || originalFilename.length > 255) {
    return Response.json({ error: "Invalid upload payload." }, { status: 400 });
  }

  const parsedPath = parseClientStoragePath(profile.client_id, storagePath);
  const currentYear = new Date().getFullYear();

  if (
    !parsedPath ||
    parsedPath.filename !== sanitizeDocumentFilename(originalFilename) ||
    // Allow a year rollover between signing and finalizing, nothing older.
    (parsedPath.year !== currentYear && parsedPath.year !== currentYear - 1)
  ) {
    return Response.json({ error: "Invalid upload reference." }, { status: 400 });
  }

  const { data: client } = await supabase
    .from("clients")
    .select("id, assigned_staff_id, company_name, is_active")
    .eq("id", profile.client_id)
    .maybeSingle();

  if (!client) {
    return Response.json({ error: "Client record not found." }, { status: 404 });
  }

  if (!client.is_active) {
    return Response.json({ error: "This client account is inactive." }, { status: 403 });
  }

  const reference: ProviderDocumentReference = {
    clientId: client.id,
    gdriveFileId: null,
    gdriveLink: null,
    storageBucket: DEFAULT_PORTAL_DOCUMENTS_BUCKET,
    storageObjectVersion: null,
    storagePath,
    storageProvider: "supabase",
  };
  const stored = await getDocumentObjectMetadata(reference);

  if (!stored) {
    return Response.json({ error: "Upload not found. Please try again." }, { status: 400 });
  }

  // The bucket enforces these too; re-check in case bucket settings drift.
  if (!stored.contentType || !isAllowedDocumentMimeType(stored.contentType) || stored.size > MAX_DOCUMENT_SIZE_BYTES) {
    await deleteDocument(reference).catch(() => undefined);
    return Response.json({ error: "Unsupported file type or size." }, { status: 400 });
  }

  const { documentId, category } = parsedPath;
  const { error: insertError } = await supabase.from("documents").insert({
    category,
    client_id: client.id,
    file_size: stored.size,
    filename: parsedPath.filename,
    id: documentId,
    mime_type: stored.contentType,
    original_filename: originalFilename,
    storage_bucket: reference.storageBucket,
    storage_object_version: stored.version,
    storage_path: storagePath,
    storage_provider: "supabase",
    uploaded_by: user.id,
    year: parsedPath.year,
  });

  if (insertError) {
    // A replayed finalize hits the primary key; that object belongs to the existing row.
    if (insertError.code === UNIQUE_VIOLATION) {
      return Response.json({ error: "This upload was already recorded." }, { status: 409 });
    }

    await deleteDocument(reference).catch(() => undefined);
    console.error("Document insert failed", { code: insertError.code, message: insertError.message });
    return Response.json({ error: "Unable to record the upload right now." }, { status: 500 });
  }

  const auditContext = getAuditRequestContext(request);
  await recordAuditEvent(supabase, {
    action: "upload",
    client_id: client.id,
    document_id: documentId,
    metadata: {
      category,
      filename: originalFilename,
      storageProvider: "supabase",
    },
    user_id: user.id,
    ...auditContext,
  });

  const { data: pendingRequest } = await adminSupabase
    .from("document_requests")
    .select("id")
    .eq("client_id", client.id)
    .eq("category", category)
    .eq("fulfilled", false)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (pendingRequest) {
    await adminSupabase
      .from("document_requests")
      .update({
        fulfilled: true,
        fulfilled_at: new Date().toISOString(),
        fulfilled_document_id: documentId,
      })
      .eq("id", pendingRequest.id);

    await recordAuditEvent(supabase, {
      action: "request_fulfilled",
      client_id: client.id,
      document_id: documentId,
      metadata: {
        category: category,
        filename: originalFilename,
        requestId: pendingRequest.id,
      },
      user_id: user.id,
      ...auditContext,
    });
  }

  try {
    const resendEnv = getResendEnv();
    const resend = new Resend(resendEnv.apiKey);
    let destinationEmail = resendEnv.to;

    if (client.assigned_staff_id) {
      const { data: assignedStaff } = await adminSupabase.from("users").select("email").eq("id", client.assigned_staff_id).maybeSingle();

      if (assignedStaff?.email) {
        destinationEmail = assignedStaff.email;
      }
    }

    await resend.emails.send({
      from: resendEnv.from,
      replyTo: profile.email,
      subject: `Portal upload from ${client.company_name}`,
      text: [
        `Client: ${client.company_name}`,
        `Uploaded by: ${profile.full_name || profile.email}`,
        `Category: ${category}`,
        `Filename: ${originalFilename}`,
        `Portal document ID: ${documentId}`,
        `Size: ${stored.size} bytes`,
      ].join("\n"),
      to: destinationEmail,
    });
  } catch (emailError) {
    console.error("Upload notification failed", emailError);
  }

  return Response.json({
    documentId,
    success: true,
  });
}
