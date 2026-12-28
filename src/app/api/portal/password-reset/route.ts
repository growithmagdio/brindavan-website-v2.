import { json, sameOrigin } from "@/lib/portal-api";
import { clientAccess, logActivity } from "@/lib/portal-access";
import { findLogin, requestIp, sendPasswordEmail } from "@/lib/portal-session";

export const runtime = "nodejs";

const recent = new Map<string, number>();

/** "Forgot password": always answers the same way, so it never reveals which emails have accounts. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Bad origin" }, 403);
  const { email: raw } = (await request.json().catch(() => ({}))) as { email?: string };
  const email = String(raw || "").trim().toLowerCase();
  const reply = json({ ok: true });
  if (!email.includes("@")) return reply;
  const last = recent.get(email) || 0;
  if (Date.now() - last < 120_000) return reply;
  recent.set(email, Date.now());
  try {
    const access = await clientAccess(email);
    const login = access ? await findLogin(email) : null;
    if (access && login && !login.disabled) {
      await sendPasswordEmail(email, `${new URL(request.url).origin}/portal/login`, { company: access.company, firstInvite: false });
      await logActivity({ email, role: "client", action: "password reset email", item: access.company, ip: await requestIp() });
    }
  } catch (error) {
    console.error("[portal] password reset failed", error);
  }
  return reply;
}
