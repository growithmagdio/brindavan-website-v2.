export const BRAND = {
  accent: "#6B3FA0",
  accentLight: "#8B5FC0",
  accentBg: "#F5F0FA",
  accentBorder: "#D4C4E8",
  dark: "#1A1A1A",
  muted: "#6B6B6B",
  lightBg: "#FAFAFA",
  white: "#FFFFFF",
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
