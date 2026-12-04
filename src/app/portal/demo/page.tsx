import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortalApp } from "@/components/client-portal/PortalApp";
import { isPortalDemoEnabled } from "@/lib/portal-demo";

export const metadata: Metadata = {
  title: "Client Portal Preview",
  description: "Preview of the Brindavan Accounts client portal with sample data.",
  robots: { index: false, follow: false },
};

export default function PortalDemoPage() {
  if (!isPortalDemoEnabled()) notFound();
  return <PortalApp />;
}
