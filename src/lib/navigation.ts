import { SERVICE_DETAILS } from "@/data/services";

export interface NavigationLink {
  label: string;
  href: string;
  children?: NavigationLink[];
}

export const PRIMARY_NAVIGATION: NavigationLink[] = [
  { label: "Home", href: "/" },
  {
    label: "About",
    href: "/about",
    children: [
      { label: "About Us", href: "/about" },
      { label: "About Our Director", href: "/about/director" },
      { label: "Why Customers Prefer Us", href: "/about/why-us" },
      { label: "Testimonials", href: "/about/testimonials" },
    ],
  },
  {
    label: "Services",
    href: "/services",
    children: SERVICE_DETAILS.map((service) => ({
      label: service.title,
      href: `/services/${service.slug}`,
    })),
  },
  {
    label: "Resources",
    href: "/resources",
    children: [
      { label: "Resources Hub", href: "/resources" },
      { label: "FAQ", href: "/resources/faq" },
      { label: "Downloads", href: "/resources/downloads" },
      { label: "Compliance Dates", href: "/resources/compliance-dates" },
    ],
  },
  {
    label: "Portfolio",
    href: "/resources/industries-served",
    children: [
      { label: "Industries Served", href: "/resources/industries-served" },
      { label: "Projects Handled", href: "/resources/projects-handled" },
    ],
  },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
  { label: "Client Portal", href: "/portal" },
];

export const FOOTER_NAVIGATION = {
  services: SERVICE_DETAILS.map((service) => ({
    label: service.title,
    href: `/services/${service.slug}`,
  })),
  company: [
    { label: "About Us", href: "/about" },
    { label: "About Our Director", href: "/about/director" },
    { label: "Why Customers Prefer Us", href: "/about/why-us" },
    { label: "Testimonials", href: "/about/testimonials" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
  ],
  resources: [
    { label: "FAQ", href: "/resources/faq" },
    { label: "Downloads", href: "/resources/downloads" },
    { label: "Compliance Dates", href: "/resources/compliance-dates" },
    { label: "Client Portal", href: "/portal" },
  ],
  portfolio: [
    { label: "Industries Served", href: "/resources/industries-served" },
    { label: "Projects Handled", href: "/resources/projects-handled" },
  ],
} as const;

/** Routes that render their own app chrome instead of the marketing Nav/Footer. */
export function isAppRoute(pathname: string | null) {
  return Boolean(pathname && (pathname === "/portal" || pathname.startsWith("/portal/") || pathname.startsWith("/auth/")));
}
