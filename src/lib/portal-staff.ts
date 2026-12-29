/**
 * The only people who can use the staff portal ("Brindavan staff: sign in with Google").
 * Fixed in code on purpose: no setting or environment variable can add anyone.
 * `greet` is what the staff overview says ("Good morning, Jayasri").
 */
export const STAFF = [
  { email: "ceo@brindavanaccounts.com", greet: "Jayasri", role: "CEO" },
  { email: "contact@brindavanaccounts.com", greet: "Admin", role: "Admin staff" },
  { email: "it@brindavanaccounts.com", greet: "CA", role: "CA staff" },
] as const;

export const STAFF_DOMAIN = "brindavanaccounts.com";

export function staffMember(email: string | null | undefined) {
  const e = (email || "").trim().toLowerCase();
  if (!e.endsWith(`@${STAFF_DOMAIN}`)) return null;
  return STAFF.find((s) => s.email === e) ?? null;
}
