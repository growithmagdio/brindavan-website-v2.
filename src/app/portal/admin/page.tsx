import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StaffApp } from "@/components/portal-live/StaffApp";
import { currentUser } from "@/lib/portal-session";

export const metadata: Metadata = { title: "Staff portal" };
export const dynamic = "force-dynamic";

export default async function PortalAdminPage() {
  const user = await currentUser();
  if (!user) redirect("/portal/login");
  if (user.kind !== "staff") redirect("/portal");
  return <StaffApp email={user.email} />;
}
