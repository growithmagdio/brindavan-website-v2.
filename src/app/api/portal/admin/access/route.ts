import { activeCompanyFolders, forgetCompanyFolders } from "@/lib/google/drive";
import { json, requireUser, sameOrigin } from "@/lib/portal-api";
import { accessRows, addAccess, logActivity, updateAccess } from "@/lib/portal-access";
import { createLogin, requestIp, sendPasswordEmail, setLoginDisabled } from "@/lib/portal-session";

export const runtime = "nodejs";
const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}$/i;

export async function GET(request: Request) {
  const user = await requireUser("staff");
  if (!user) return json({ error: "Staff sign-in required" }, 401);
  if (new URL(request.url).searchParams.get("refresh")) forgetCompanyFolders();
  const [folders, rows] = await Promise.all([activeCompanyFolders(), accessRows(true)]);
  return json({ companies: [...folders.keys()].sort((a, b) => a.localeCompare(b)), rows });
}

/** Add a client login for a company and email them a "set your password" link. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Bad origin" }, 403);
  const user = await requireUser("staff");
  if (!user) return json({ error: "Staff sign-in required" }, 401);
  const body = (await request.json().catch(() => ({}))) as { email?: string; company?: string };
  const email = String(body.email || "").trim().toLowerCase();
  const company = String(body.company || "").trim();
  if (!EMAIL.test(email)) return json({ error: "Enter a valid email address." }, 400);
  if (!(await activeCompanyFolders()).has(company)) return json({ error: "Choose a company from the list." }, 400);
  const rows = await accessRows(true);
  if (rows.some((r) => r.email === email && r.status.toLowerCase() === "active")) {
    return json({ error: "That email already has active portal access." }, 409);
  }
  await addAccess(email, company, `Added by ${user.email}`);
  await createLogin(email);
  await sendPasswordEmail(email, `${new URL(request.url).origin}/portal/login`, { company, firstInvite: true });
  const row = (await accessRows(true)).find((r) => r.email === email && r.company === company);
  if (row) await updateAccess({ ...row, loginCreated: new Date().toISOString().slice(0, 10) });
  await logActivity({ email: user.email, role: "staff", action: "client added + invited", item: `${company} / ${email}`, ip: await requestIp() });
  return json({ ok: true });
}

/** Turn a client's access on or off (Active / Disabled). */
export async function PATCH(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Bad origin" }, 403);
  const user = await requireUser("staff");
  if (!user) return json({ error: "Staff sign-in required" }, 401);
  const { row: rowNumber, status } = (await request.json().catch(() => ({}))) as { row?: number; status?: string };
  if (status !== "Active" && status !== "Disabled") return json({ error: "Unknown status" }, 400);
  const row = (await accessRows(true)).find((r) => r.row === rowNumber);
  if (!row) return json({ error: "Row not found" }, 404);
  await updateAccess({ ...row, status });
  const othersActive = (await accessRows(true)).some((r) => r.email === row.email && r.status.toLowerCase() === "active");
  await setLoginDisabled(row.email, !othersActive);
  await logActivity({ email: user.email, role: "staff", action: `client ${status.toLowerCase()}`, item: `${row.company} / ${row.email}`, ip: await requestIp() });
  return json({ ok: true });
}
