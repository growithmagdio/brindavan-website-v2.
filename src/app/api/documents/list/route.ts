import { getPortalAuthContext } from "@/lib/portal-server";
import { serializeDocumentList, type DocumentListItem } from "@/lib/portal";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { user, profile } = await getPortalAuthContext(supabase);

  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  if (!profile?.client_id) {
    return Response.json({ documents: [] });
  }

  const url = new URL(request.url);
  const category = url.searchParams.get("category");
  const year = url.searchParams.get("year");
  const search = url.searchParams.get("search");

  let query = supabase
    .from("documents")
    .select("category, created_at, file_size, id, mime_type, notes, original_filename, status, year")
    .eq("client_id", profile.client_id)
    .neq("status", "deleted")
    .order("created_at", { ascending: false });

  if (category) {
    query = query.eq("category", category as DocumentListItem["category"]);
  }

  if (year) {
    query = query.eq("year", Number(year));
  }

  if (search) {
    query = query.ilike("original_filename", `%${search}%`);
  }

  const { data, error } = await query;

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({
    documents: serializeDocumentList(data || []),
  });
}
