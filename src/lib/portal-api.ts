import "server-only";
import { NextResponse } from "next/server";
import { currentUser, type PortalUser } from "@/lib/portal-session";

export const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Same-origin check for state-changing requests (cookie is SameSite=Lax, this is a second lock). */
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin;
}

export async function requireUser(kind?: PortalUser["kind"]) {
  const user = await currentUser();
  if (!user || (kind && user.kind !== kind)) return null;
  return user;
}
