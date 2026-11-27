import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountNotice } from "@/components/dashboard/ui";
import { PortalDashboardShell } from "@/components/portal/PortalDashboardShell";
import { getPortalAuthContext } from "@/lib/portal-server";
import { getClientDashboardMetrics } from "@/lib/portal-metrics";
import { getComplianceOutlook } from "@/lib/compliance-calendar";
import { formatDocumentCategory, isStaffRole, serializeDocumentList } from "@/lib/portal";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Client Portal",
  description: "Access your secure document portal to upload and manage your business documents.",
};

export default async function PortalPage() {
  const supabase = await createSupabaseServerClient();
  const { user, profile } = await getPortalAuthContext(supabase);

  if (!user) {
    redirect("/portal/login");
  }

  if (!profile) {
    return (
      <AccountNotice tone="warning" title="Your account is almost ready">
        You&apos;re signed in, but your portal profile hasn&apos;t been set up yet. Brindavan will finish this shortly. Write to
        info@brindavanaccounts.com if it takes longer than a working day.
      </AccountNotice>
    );
  }

  if (isStaffRole(profile.role)) {
    redirect("/portal/admin");
  }

  if (!profile.client_id) {
    return (
      <AccountNotice title="Portal access confirmed">
        Your account is signed in, but it is not linked to a client record yet. Once that link is added, your document library will appear
        here automatically.
      </AccountNotice>
    );
  }

  const clientId = profile.client_id;
  const [{ data: documents }, { data: pendingRequests }, { data: client }, metrics] = await Promise.all([
    supabase
      .from("documents")
      .select("category, created_at, file_size, id, mime_type, notes, original_filename, status, year")
      .eq("client_id", clientId)
      .neq("status", "deleted")
      .order("created_at", { ascending: false }),
    supabase
      .from("document_requests")
      .select("created_at, due_date, id, message, category")
      .eq("client_id", clientId)
      .eq("fulfilled", false)
      .order("created_at", { ascending: false }),
    supabase.from("clients").select("company_name").eq("id", clientId).maybeSingle(),
    // Charts are an enhancement: if aggregation fails, the documents and requests still render.
    getClientDashboardMetrics(supabase, clientId).catch((error: unknown) => {
      console.error("[portal] client metrics failed", error);
      return null;
    }),
  ]);

  return (
    <PortalDashboardShell
      canDelete={false}
      canUpload
      companyName={client?.company_name ?? null}
      compliance={metrics?.compliance ?? getComplianceOutlook()}
      initialDocuments={serializeDocumentList(documents || [])}
      metrics={metrics}
      pendingRequests={(pendingRequests || []).map((request) => ({
        category: formatDocumentCategory(request.category),
        createdAt: request.created_at,
        dueDate: request.due_date,
        id: request.id,
        message: request.message,
        requestedByEmail: null,
        requestedByName: null,
      }))}
      roleLabel={profile.role}
      userName={profile.full_name || profile.email || user.email || "Portal user"}
    />
  );
}
