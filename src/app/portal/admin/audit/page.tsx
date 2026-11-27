import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminAuditShell } from "@/components/portal/AdminAuditShell";
import { getAdminAuditEntries } from "@/lib/portal-admin";
import { getPortalAuthContext } from "@/lib/portal-server";
import { isStaffRole } from "@/lib/portal";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AccountNotice } from "@/components/dashboard/ui";

export const metadata: Metadata = {
  title: "Portal Audit Trail",
  description: "Review uploads, downloads, deletions, and document request history.",
};

export default async function PortalAdminAuditPage() {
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

  const entries = await getAdminAuditEntries(supabase);

  return <AdminAuditShell entries={entries} />;
}
