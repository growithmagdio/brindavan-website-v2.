import type { IconName } from "@/components/dashboard/icons";

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: IconName;
  /** In-page section id this item scroll-spies on (pathname must equal the href's path). */
  section?: string;
  /** Extra path prefixes that also mark this item active, e.g. client detail pages. */
  activePrefixes?: string[];
  external?: boolean;
};

export type DashboardNavGroup = {
  label: string;
  items: DashboardNavItem[];
};

export const CLIENT_NAVIGATION: DashboardNavGroup[] = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", href: "/portal#overview", icon: "overview", section: "overview" },
      { label: "Requests", href: "/portal#requests", icon: "requests", section: "requests" },
      { label: "Compliance", href: "/portal#compliance", icon: "calendar", section: "compliance" },
      { label: "Upload", href: "/portal#upload", icon: "upload", section: "upload" },
      { label: "Documents", href: "/portal#documents", icon: "documents", section: "documents" },
    ],
  },
  {
    label: "Brindavan",
    items: [
      { label: "Contact us", href: "/contact", icon: "contact" },
      { label: "Website", href: "/", icon: "website" },
    ],
  },
];

export const STAFF_NAVIGATION: DashboardNavGroup[] = [
  {
    label: "Practice",
    items: [
      { label: "Overview", href: "/portal/admin#overview", icon: "overview", section: "overview" },
      { label: "Attention", href: "/portal/admin#attention", icon: "attention", section: "attention" },
      { label: "Documents", href: "/portal/admin#documents", icon: "documents", section: "documents" },
      { label: "Clients", href: "/portal/admin#clients", icon: "clients", section: "clients", activePrefixes: ["/portal/admin/clients/"] },
      { label: "Audit trail", href: "/portal/admin/audit", icon: "audit" },
    ],
  },
  {
    label: "Brindavan",
    items: [{ label: "Website", href: "/", icon: "website" }],
  },
];

export function splitHref(href: string) {
  const [path, hash] = href.split("#");
  return { path, hash: hash || null };
}

/** Breadcrumb trail for the top bar, derived from the route. */
export function getBreadcrumbs(pathname: string, isStaff: boolean): string[] {
  if (!isStaff) return ["Client portal", "Overview"];
  if (pathname.startsWith("/portal/admin/audit")) return ["Practice", "Audit trail"];
  if (pathname.startsWith("/portal/admin/clients/")) return ["Practice", "Clients", "Client files"];
  return ["Practice", "Overview"];
}
