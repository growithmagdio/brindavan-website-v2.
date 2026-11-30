// Visual tokens only — Jeton-style editorial system in the Brindavan logo colours:
// violet (#7858C0) leads, orchid (#D060D0) accents, deep plum is the body colour.
export const BRAND = {
  accent: "#6747B3",
  accentLight: "#7858C0",
  accentBg: "#F4EEFC",
  accentBorder: "#E5DCF1",
  dark: "#22113D",
  muted: "#64567A",
  lightBg: "#FFFFFF",
  white: "#FFFFFF",
  signal: "#7858C0",
  ink: "#22113D",
  sand: "#E5DCF1",
  linen: "#F4EEFC",
  ash: "#ABABAB",
  coral: "#D060D0",
  cobalt: "#5B6CE0",
  emerald: "#7858C0",
  orchid: "#D060D0",
  plum: "#22113D",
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
