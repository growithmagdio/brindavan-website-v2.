import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PortalFiles } from "@/components/portal/PortalFiles";
import { PortalHeader } from "@/components/portal/PortalHeader";
import { currentUser } from "@/lib/portal-session";

export const metadata: Metadata = {
  title: "Client Portal",
  description: "Your company documents from Brindavan Accounts.",
};
export const dynamic = "force-dynamic";

export default async function PortalPage() {
  const user = await currentUser();
  if (!user) redirect("/portal/login");
  if (user.kind === "staff") redirect("/portal/admin");

  return (
    <>
      <PortalHeader title={user.access.company} subtitle="Your documents" email={user.email} />
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <PortalFiles canUpload />
        <p className="mt-6 text-xs leading-5 text-fg-subtle">
          Only you and the Brindavan team can see these files. Every download and upload is recorded. Questions? Write to info@brindavanaccounts.com.
        </p>
      </main>
    </>
  );
}
