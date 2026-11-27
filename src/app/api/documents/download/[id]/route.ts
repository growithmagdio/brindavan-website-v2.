import { downloadDocument, getProviderDocumentReference } from "@/lib/documents/storage";
import { getAuditRequestContext, getPortalAuthContext, recordAuditEvent } from "@/lib/portal-server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const supabase = await createSupabaseServerClient();
  const { user } = await getPortalAuthContext(supabase);

  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data: document, error } = await supabase
    .from("documents")
    .select(
      "client_id, gdrive_file_id, gdrive_link, id, mime_type, original_filename, storage_bucket, storage_object_version, storage_path, storage_provider",
    )
    .eq("id", params.id)
    .maybeSingle();

  if (error || !document) {
    return Response.json({ error: error?.message || "Document not found." }, { status: 404 });
  }

  try {
    const download = await downloadDocument(getProviderDocumentReference(document));

    await recordAuditEvent(supabase, {
      action: "download",
      client_id: document.client_id,
      document_id: document.id,
      metadata: {
        filename: document.original_filename,
      },
      user_id: user.id,
      ...getAuditRequestContext(request),
    });

    const contentType = document.mime_type || download.contentType || "application/octet-stream";
    const encodedFilename = encodeURIComponent(document.original_filename);

    return new Response(download.body, {
      headers: {
        "Content-Disposition": `attachment; filename*=UTF-8''${encodedFilename}`,
        "Content-Type": contentType,
      },
    });
  } catch (downloadError) {
    return Response.json(
      {
        error: downloadError instanceof Error ? downloadError.message : "Unable to download this file right now.",
      },
      { status: 502 },
    );
  }
}
