import { json, requireUser, sameOrigin } from "@/lib/portal-api";
import { accessRows, logActivity, updateAccess } from "@/lib/portal-access";
import { createLogin, requestIp, sendPasswordEmail } from "@/lib/portal-session";

export const runtime = "nodejs";
export const maxDuration = 300;

/** Create the login (if needed) and send the "set your password" email, for one row or all pending rows. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Bad origin" }, 403);
  const user = await requireUser("staff");
  if (!user) return json({ error: "Staff sign-in required" }, 401);
  const { row: rowNumber, allPending } = (await request.json().catch(() => ({}))) as { row?: number; allPending?: boolean };
  const rows = await accessRows(true);
  const targets = allPending
    ? rows.filter((r) => r.status.toLowerCase() === "active" && !r.loginCreated)
    : rows.filter((r) => r.row === rowNumber && r.status.toLowerCase() === "active");
  if (!targets.length) return json({ error: "Nothing to invite." }, 400);

  const continueUrl = `${new URL(request.url).origin}/portal/login`;
  const failed: string[] = [];
  const done = new Set<string>();
  for (const row of targets) {
    try {
      if (!done.has(row.email)) {
        await createLogin(row.email);
        await sendPasswordEmail(row.email, continueUrl, { company: row.company, firstInvite: true });
        done.add(row.email);
      }
      await updateAccess({ ...row, loginCreated: new Date().toISOString().slice(0, 10) });
    } catch (error) {
      console.error("[portal] invite failed", row.email, error);
      failed.push(row.email);
    }
  }
  await logActivity({ email: user.email, role: "staff", action: "invite sent", item: `${done.size} email(s)`, ip: await requestIp() });
  return json({ ok: true, invited: done.size, failed });
}
