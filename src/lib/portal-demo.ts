/**
 * The demo portal (/portal/demo) shows the new portal design with fictional data and needs no login.
 * It is only served when NEXT_PUBLIC_PORTAL_DEMO is "true", so it can be switched off before go-live.
 */
export function isPortalDemoEnabled() {
  return process.env.NEXT_PUBLIC_PORTAL_DEMO === "true";
}

/** Preview-only credentials shown on the login page: they open /portal/demo and never reach Supabase. */
export const DEMO_LOGIN = { email: "demo@orchidbay.example", password: "Preview2026!" } as const;
