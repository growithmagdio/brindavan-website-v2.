import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ClientApp } from "@/components/portal-live/ClientApp";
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
  return <ClientApp company={user.access.company} email={user.email} />;
}
