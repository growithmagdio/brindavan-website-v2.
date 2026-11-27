import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminOverviewShell } from "@/components/portal/AdminOverviewShell";
import { getAdminDashboardData } from "@/lib/portal-admin";
import { getAdminDashboardMetrics } from "@/lib/portal-metrics";
import { getPortalAuthContext } from "@/lib/portal-server";
import { isStaffRole } from "@/lib/portal";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AccountNotice } from "@/components/dashboard/ui";

export const metadata: Metadata = {
  title: "Portal Admin",
  description: "Staff and admin dashboard for browsing and downloading client documents.",
};

export default async function PortalAdminPage() {
  const supabase = await createSupabaseServerClient();
  const { user, profile } = await getPortalAuthContext(supabase);

  if (!user) {
    redirect("/portal/login");
  }

  if (!profile) {
    return (
      <AccountNotice tone="warning" title="Your account is almost ready">
        You&apos;re signed in, but your portal profile hasn&apos;t been provisioned yet. An administrator needs to finish setting it up.
      </AccountNotice>
    );
  }

  if (!isStaffRole(profile.role)) {
    redirect("/portal");
  }

  const [{ clients, documents }, metrics] = await Promise.all([
    getAdminDashboardData(supabase),
    // Charts are an enhancement: if aggregation fails, the explorer and client list still render.
    getAdminDashboardMetrics(supabase).catch((error: unknown) => {
      console.error("[portal] admin metrics failed", error);
      return null;
    }),
  ]);

  return <AdminOverviewShell clients={clients} documents={documents} metrics={metrics} userName={profile.full_name || profile.email || "there"} />;
}
