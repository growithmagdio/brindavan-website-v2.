import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminClientDetailShell } from "@/components/portal/AdminClientDetailShell";
import { getAdminClientDetailData } from "@/lib/portal-admin";
import { getClientDetailMetrics } from "@/lib/portal-metrics";
import { getPortalAuthContext } from "@/lib/portal-server";
import { isStaffRole } from "@/lib/portal";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AccountNotice } from "@/components/dashboard/ui";

export const metadata: Metadata = {
  title: "Client Files",
  description: "Browse and download portal documents for a specific client.",
};

export default async function PortalAdminClientPage(props: { params: Promise<{ clientId: string }> }) {
  const params = await props.params;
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

  const [{ client, documents, pendingRequests }, metrics] = await Promise.all([
    getAdminClientDetailData(supabase, params.clientId),
    getClientDetailMetrics(supabase, params.clientId).catch((error: unknown) => {
      console.error("[portal] client detail metrics failed", error);
      return null;
    }),
  ]);

  if (!client) {
    notFound();
  }

  return (
    <AdminClientDetailShell
      clientId={client.id}
      clientName={client.company_name}
      contactEmail={client.contact_email}
      documents={documents}
      metrics={metrics}
      pendingRequests={pendingRequests}
    />
  );
}
