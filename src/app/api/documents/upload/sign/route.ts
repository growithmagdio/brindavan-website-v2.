import { randomUUID } from "node:crypto";
import { createDocumentUploadTarget } from "@/lib/documents/storage";
import { getPortalAuthContext } from "@/lib/portal-server";
import { MAX_DOCUMENT_SIZE_BYTES, isAllowedDocumentMimeType, isDocumentCategory } from "@/lib/portal";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type SignPayload = {
  category?: unknown;
  filename?: unknown;
  mimeType?: unknown;
  size?: unknown;
};

// Step 1 of 2: issue a signed, single-object upload slot inside the caller's own
// client prefix. The file goes straight to storage; /api/documents/upload finalizes.
export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { user, profile } = await getPortalAuthContext(supabase);

  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as SignPayload | null;
  const { category, filename, mimeType, size } = body ?? {};

  if (
    typeof category !== "string" ||
    !isDocumentCategory(category) ||
    typeof filename !== "string" ||
    !filename.trim() ||
    filename.length > 255 ||
    typeof mimeType !== "string" ||
    typeof size !== "number" ||
    !Number.isFinite(size) ||
    size <= 0
  ) {
    return Response.json({ error: "Invalid upload payload." }, { status: 400 });
  }

  if (!isAllowedDocumentMimeType(mimeType)) {
    return Response.json({ error: "Unsupported file type." }, { status: 400 });
  }

  if (size > MAX_DOCUMENT_SIZE_BYTES) {
    return Response.json({ error: "File size exceeds 25MB." }, { status: 400 });
  }

  if (!profile?.client_id) {
    return Response.json({ error: "Your portal account is not linked to a client yet." }, { status: 403 });
  }

  const { data: client } = await supabase
    .from("clients")
    .select("id, is_active")
    .eq("id", profile.client_id)
    .maybeSingle();

  if (!client) {
    return Response.json({ error: "Client record not found." }, { status: 404 });
  }

  if (!client.is_active) {
    return Response.json({ error: "This client account is inactive." }, { status: 403 });
  }

  try {
    const target = await createDocumentUploadTarget({
      category,
      clientId: client.id,
      documentId: randomUUID(),
      filename,
      year: new Date().getFullYear(),
    });

    return Response.json({
      storagePath: target.providerReference.storagePath,
      token: target.token,
      uploadUrl: target.uploadUrl,
    });
  } catch (signError) {
    console.error("Unable to prepare document upload", signError);
    return Response.json({ error: "Unable to prepare the upload right now." }, { status: 502 });
  }
}
