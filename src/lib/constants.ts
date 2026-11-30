// Visual tokens only — "editorial fintech on warm marble" (Jeton reference).
// Signal orange is the single chromatic voice; ink roast is the body colour.
export const BRAND = {
  accent: "#D42C13",
  accentLight: "#F73B20",
  accentBg: "#FDEDEA",
  accentBorder: "#E7DCDB",
  dark: "#360802",
  muted: "#7A5A55",
  lightBg: "#FFFFFF",
  white: "#FFFFFF",
  signal: "#F73B20",
  ink: "#360802",
  sand: "#E7DCDB",
  linen: "#FDEDEA",
  ash: "#ABABAB",
  coral: "#FB2D54",
  cobalt: "#477EE9",
  emerald: "#34C771",
} as const;

export const CONTACT = {
  phone: "+65 8139 8215",
  email: "info@brindavanaccounts.com",
  whatsapp: "https://wa.me/6581398215",
  location: "Singapore",
} as const;

export const LOGO_SRC = "/images/logo.png";

export const SERVICES = [
  "Accounting & Bookkeeping",
  "Advisory",
  "Audit Co-ordination",
  "Company Incorporation",
  "Compliance",
  "Corporate Secretary",
  "Payroll",
  "Tax Filing",
  "Outsourced CFO",
  "Nominee Director",
  "Payments",
  "Errand",
] as const;

export function serviceSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/ & /g, "-")
    .replace(/ /g, "-");
}
