import "server-only";

import type { User } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Tables, TablesInsert } from "@/lib/supabase/database.types";

export type PortalProfile = Pick<Tables<"users">, "client_id" | "email" | "full_name" | "id" | "role">;

type PortalSupabaseClient = SupabaseClient<Database>;

export async function getPortalAuthContext(supabase: PortalSupabaseClient): Promise<{
  profile: PortalProfile | null;
  user: User | null;
}> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      profile: null,
      user: null,
    };
  }

  const { data: profile } = await supabase
    .from("users")
    .select("client_id, email, full_name, id, role")
    .eq("id", user.id)
    .maybeSingle();

  return {
    profile,
    user,
  };
}

export function getAuditRequestContext(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  return {
    ip_address: forwardedFor?.split(",")[0]?.trim() || null,
    user_agent: request.headers.get("user-agent"),
  };
}

// Audit rows are compliance evidence: never let a failed insert disappear silently.
// Callers decide whether to fail the request; the error is always logged.
export async function recordAuditEvent(supabase: PortalSupabaseClient, event: TablesInsert<"audit_trail">) {
  const { error } = await supabase.from("audit_trail").insert(event);

  if (error) {
    console.error("Audit trail insert failed", {
      action: event.action,
      clientId: event.client_id,
      code: error.code,
      documentId: event.document_id,
      message: error.message,
    });
  }

  return { error };
}
