import { cookies } from "next/headers";
import { PORTAL_CONFIG as C } from "@/lib/google/config";
import { json, sameOrigin } from "@/lib/portal-api";
import { logActivity } from "@/lib/portal-access";
import { authorise, createSessionCookie, requestIp, verifySessionCookie } from "@/lib/portal-session";

export const runtime = "nodejs";

/** Swap a fresh Firebase sign-in for an 8-hour httpOnly session — only for allowed staff or active clients. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Bad origin" }, 403);
  const { idToken } = (await request.json().catch(() => ({}))) as { idToken?: string };
  if (!idToken) return json({ error: "Missing sign-in" }, 400);
  let session: string;
  try {
    session = await createSessionCookie(idToken);
  } catch {
    return json({ error: "Sign-in expired. Please try again." }, 401);
  }
  const claims = await verifySessionCookie(session);
  const user = claims ? await authorise(claims) : null;
  if (!user) {
    await logActivity({ email: claims?.email || "unknown", role: "-", action: "login refused", ip: await requestIp() });
    const google = claims?.firebase?.sign_in_provider === "google.com";
    return json(
      {
        error: google
          ? "This Google account can't open the staff portal. Only Brindavan staff (ceo@, contact@ and it@brindavanaccounts.com) can sign in here."
          : "This account does not have portal access. Please contact Brindavan.",
      },
      403,
    );
  }
  (await cookies()).set(C.sessionCookie, session, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: C.sessionHours * 3600,
  });
  await logActivity({ email: user.email, role: user.kind, action: "login", item: user.kind === "client" ? user.access.company : "", ip: await requestIp() });
  return json({ ok: true, next: user.kind === "staff" ? "/portal/admin" : "/portal" });
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Bad origin" }, 403);
  (await cookies()).delete(C.sessionCookie);
  return json({ ok: true });
}
