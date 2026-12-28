import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PortalHeader } from "@/components/portal/PortalHeader";
import { StaffAdmin } from "@/components/portal/StaffAdmin";
import { currentUser } from "@/lib/portal-session";

export const metadata: Metadata = { title: "Portal admin" };
export const dynamic = "force-dynamic";

export default async function PortalAdminPage() {
  const user = await currentUser();
  if (!user) redirect("/portal/login");
  if (user.kind !== "staff") redirect("/portal");

  return (
    <>
      <PortalHeader title="Client portal access" subtitle="Brindavan staff" email={user.email} />
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <StaffAdmin />
        <p className="mt-6 text-xs leading-5 text-fg-subtle">
          Files live in the &quot;Brindavan Client Portal&quot; Shared Drive. Add or change files there as usual; clients see them here straight away. The access list
          and the activity log are the &quot;_Portal access&quot; and &quot;_Portal activity log&quot; sheets in the same Shared Drive.
        </p>
      </main>
    </>
  );
}
