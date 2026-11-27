import { getAdminDashboardData } from "@/lib/portal-admin";
import { getPortalAuthContext } from "@/lib/portal-server";
import { isStaffRole } from "@/lib/portal";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const { user, profile } = await getPortalAuthContext(supabase);

  if (!user) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  if (!isStaffRole(profile?.role)) {
    return Response.json({ error: "Staff access required." }, { status: 403 });
  }

  try {
    const { clients } = await getAdminDashboardData(supabase);

    return Response.json({
      clients,
    });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : "Unable to load client summaries.",
      },
      { status: 500 },
    );
  }
}
