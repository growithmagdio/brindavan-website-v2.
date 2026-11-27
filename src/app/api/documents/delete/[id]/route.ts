import { deleteDocument, getProviderDocumentReference } from "@/lib/documents/storage";
import { getAuditRequestContext, getPortalAuthContext, recordAuditEvent } from "@/lib/portal-server";
import { isStaffRole } from "@/lib/portal";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const supabase = await createSupabaseServerClient();
  const { user, profile } = await getPortalAuthContext(supabase);

  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  if (!isStaffRole(profile?.role)) {
    return Response.json({ error: "Only staff and admin users can delete documents." }, { status: 403 });
  }

  const { data: document, error } = await supabase
    .from("documents")
    .select("client_id, gdrive_file_id, gdrive_link, id, storage_bucket, storage_object_version, storage_path, storage_provider")
    .eq("id", params.id)
    .maybeSingle();

  if (error || !document) {
    return Response.json({ error: error?.message || "Document not found." }, { status: 404 });
  }

  try {
    await deleteDocument(getProviderDocumentReference(document));
  } catch (deleteError) {
    return Response.json(
      {
        error: deleteError instanceof Error ? deleteError.message : "Unable to delete this file right now.",
      },
      { status: 502 },
    );
  }

  const { error: updateError } = await supabase
    .from("documents")
    .update({
      status: "deleted",
    })
    .eq("id", document.id);

  if (updateError) {
    return Response.json({ error: updateError.message }, { status: 500 });
  }

  await recordAuditEvent(supabase, {
    action: "delete",
    client_id: document.client_id,
    document_id: document.id,
    user_id: user.id,
    ...getAuditRequestContext(request),
  });

  return Response.json({
    success: true,
  });
}
